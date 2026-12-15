import type { ReactElement } from "react";
import { render } from "@react-email/components";
import nodemailer, { type Transporter } from "nodemailer";
import { Resend } from "resend";

/*
 * One place that sends every email. Two ways to send, chosen by environment variables:
 *
 *   1. Google Workspace (SMTP), used when SMTP_USER and SMTP_PASS are set:
 *        SMTP_HOST  – default smtp.gmail.com
 *        SMTP_PORT  – default 465 (SSL). 587 also works (STARTTLS).
 *        SMTP_USER  – the mailbox, e.g. inquiry@greenwayvisacenter.lk
 *        SMTP_PASS  – that mailbox's 16-letter Google App password (not its normal password)
 *      Gmail only sends "from" the signed-in mailbox or one of its aliases, so EMAIL_FROM
 *      defaults to "Greenway Visa Center <SMTP_USER>".
 *   2. Resend, used when RESEND_API_KEY is set (and SMTP isn't).
 *
 * With neither, emails are skipped and logged; enquiries are still saved.
 * Not "server-only": lib/security-alerts uses it, and the scripts/ folder imports that.
 */

export type MailProvider = "smtp" | "resend";

export type Mail = {
  to: string | string[];
  subject: string;
  replyTo?: string;
  headers?: Record<string, string>;
} & ({ react: ReactElement; text?: string } | { react?: undefined; text: string });

export type MailResult = { ok: true } | { ok: false; error: string; skipped?: boolean };

const BRAND = "Greenway Visa Center";
const RESEND_TEST_FROM = `${BRAND} <onboarding@resend.dev>`;

export function mailProvider(): MailProvider | null {
  if (process.env.SMTP_USER && process.env.SMTP_PASS) return "smtp";
  if (process.env.RESEND_API_KEY) return "resend";
  return null;
}

/** The "From" line emails are sent with. */
export function mailFrom(provider = mailProvider()): string {
  if (process.env.EMAIL_FROM) return process.env.EMAIL_FROM;
  if (provider === "smtp") return `${BRAND} <${process.env.SMTP_USER}>`;
  return RESEND_TEST_FROM;
}

/** For Admin → System: which service is used and any setup problem. */
export function mailStatus(): { provider: MailProvider | null; from: string; warning?: string } {
  const provider = mailProvider();
  const from = mailFrom(provider);
  if (provider === "smtp") {
    const user = process.env.SMTP_USER!.toLowerCase();
    const fromAddress = (from.match(/<([^>]+)>/)?.[1] ?? from).trim().toLowerCase();
    if (fromAddress !== user)
      return {
        provider,
        from,
        warning: `EMAIL_FROM (${fromAddress}) isn't the signed-in mailbox (${user}). Gmail replaces it unless it's an alias added in that mailbox's "Send mail as" settings.`,
      };
  }
  if (provider === "resend" && from.includes("resend.dev"))
    return { provider, from, warning: "Using Resend's test sender: only the Resend account owner receives emails." };
  return { provider, from };
}

let smtp: Transporter | null = null;
function smtpTransport() {
  if (!smtp) {
    const port = Number(process.env.SMTP_PORT || 465);
    smtp = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS?.replace(/\s+/g, "") },
      // Fail fast on a serverless function instead of hanging until the platform kills it
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }
  return smtp;
}

/** Send one email. Never throws: returns the reason instead. */
export async function sendMail(mail: Mail): Promise<MailResult> {
  const provider = mailProvider();
  if (!provider) return { ok: false, skipped: true, error: "No email service is set up (SMTP_USER/SMTP_PASS or RESEND_API_KEY)." };
  const from = mailFrom(provider);

  try {
    if (provider === "resend") {
      const base = { from, to: mail.to, subject: mail.subject, replyTo: mail.replyTo, headers: mail.headers };
      const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send(
        mail.react ? { ...base, react: mail.react, text: mail.text } : { ...base, text: mail.text },
      );
      return error ? { ok: false, error: `Resend refused it: ${error.message}` } : { ok: true };
    }

    const [html, text] = mail.react
      ? await Promise.all([render(mail.react), mail.text ?? render(mail.react, { plainText: true })])
      : [undefined, mail.text];
    await smtpTransport().sendMail({ from, to: mail.to, subject: mail.subject, replyTo: mail.replyTo, headers: mail.headers, html, text });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: explain(e) };
  }
}

/** Turn SMTP errors into something a staff member can act on. */
function explain(e: unknown): string {
  const err = e as { code?: string; responseCode?: number; message?: string };
  if (err.code === "EAUTH" || err.responseCode === 535)
    return "Google refused the sign-in. Check SMTP_USER is the full email address and SMTP_PASS is a current App password (2-Step Verification must be on).";
  if (err.code === "ETIMEDOUT" || err.code === "ECONNECTION" || err.code === "ESOCKET")
    return `Couldn't reach the mail server (${err.code}). Check SMTP_HOST and SMTP_PORT.`;
  if (err.responseCode === 550 || err.responseCode === 554) return `The mail server rejected it: ${err.message}`;
  return err.message || "Unknown email error";
}
