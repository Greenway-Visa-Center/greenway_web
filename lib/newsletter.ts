import "server-only";
import { randomBytes } from "node:crypto";
import { after } from "next/server";
import { eq } from "drizzle-orm";
import ConfirmSubscriptionEmail from "@/emails/confirm-subscription";
import { logActivity } from "@/lib/audit";
import { db } from "@/lib/db";
import { sendMail } from "@/lib/mailer";
import { newsletterSubscribers } from "@/lib/db/schema";
import { getContact } from "@/lib/settings";

/*
 * Newsletter (Phase 7): double opt-in.
 *   sign up → "pending" + confirmation email → they press "Yes, subscribe me" → "active"
 * The same token is used for their unsubscribe link. Every reply to the visitor is the same
 * ("check your inbox"), so the form never reveals whether an address is already subscribed.
 */

const CONFIRM_LINK_DAYS = 7;
/** Don't resend a confirmation to the same address more often than this */
const RESEND_AFTER_MS = 10 * 60 * 1000;

const newToken = () => randomBytes(24).toString("base64url");
const appUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");

export const confirmUrl = (token: string) => `${appUrl()}/newsletter/confirm?token=${encodeURIComponent(token)}`;
export const unsubscribeUrl = (token: string) => `${appUrl()}/newsletter/unsubscribe?token=${encodeURIComponent(token)}`;

/** Headers for every newsletter email (one-click unsubscribe in Gmail/Yahoo; RFC 8058). Use when sending. */
export const listUnsubscribeHeaders = (token: string) => ({
  "List-Unsubscribe": `<${appUrl()}/api/newsletter/unsubscribe?token=${encodeURIComponent(token)}>`,
  "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
});

async function sendConfirmation(email: string, token: string) {
  try {
    const contact = await getContact();
    const r = await sendMail({
      to: email,
      replyTo: process.env.EMAIL_REPLY_TO || contact.email,
      subject: "Please confirm your subscription",
      react: ConfirmSubscriptionEmail({ confirmUrl: confirmUrl(token), contact }),
    });
    if (!r.ok) console.error(`[newsletter] confirmation email ${r.skipped ? "skipped" : "failed"}:`, r.error);
  } catch (e) {
    console.error("[newsletter] confirmation email failed", e);
  }
}

/** Sign up (or re-subscribe). Sends the confirmation email in the background. */
export async function subscribe(rawEmail: string, source = "footer") {
  const email = rawEmail.trim().toLowerCase();
  const [existing] = await db.select().from(newsletterSubscribers).where(eq(newsletterSubscribers.email, email)).limit(1);
  const now = new Date();

  if (!existing) {
    const token = newToken();
    await db.insert(newsletterSubscribers).values({ email, token, source, confirmationSentAt: now });
    after(() => sendConfirmation(email, token));
    return;
  }
  if (existing.status === "active") return; // already subscribed: nothing to do (same reply to the visitor)

  // Pending (didn't confirm yet) or unsubscribed (wants back in): new link, but not too often
  const recentlySent = existing.confirmationSentAt && now.getTime() - existing.confirmationSentAt.getTime() < RESEND_AFTER_MS;
  if (existing.status === "pending" && recentlySent) return;
  const token = existing.status === "unsubscribed" ? newToken() : existing.token;
  await db
    .update(newsletterSubscribers)
    .set({ status: "pending", token, confirmationSentAt: now, unsubscribedAt: null, source })
    .where(eq(newsletterSubscribers.id, existing.id));
  after(() => sendConfirmation(email, token));
}

export async function findByToken(token: string) {
  if (!token || token.length > 100) return null;
  const [row] = await db.select().from(newsletterSubscribers).where(eq(newsletterSubscribers.token, token)).limit(1);
  return row ?? null;
}

export type ConfirmResult = "confirmed" | "already" | "expired" | "invalid";

export async function confirm(token: string): Promise<ConfirmResult> {
  const row = await findByToken(token);
  if (!row || row.status === "unsubscribed") return "invalid";
  if (row.status === "active") return "already";
  const sent = row.confirmationSentAt ?? row.createdAt;
  if (Date.now() - sent.getTime() > CONFIRM_LINK_DAYS * 86_400_000) return "expired";
  await db.update(newsletterSubscribers).set({ status: "active", confirmedAt: new Date() }).where(eq(newsletterSubscribers.id, row.id));
  return "confirmed";
}

export async function unsubscribe(token: string): Promise<"unsubscribed" | "invalid"> {
  const row = await findByToken(token);
  if (!row) return "invalid";
  if (row.status !== "unsubscribed") {
    await db.update(newsletterSubscribers).set({ status: "unsubscribed", unsubscribedAt: new Date() }).where(eq(newsletterSubscribers.id, row.id));
    await logActivity({ actorId: null, action: "newsletter.unsubscribe", summary: "A subscriber unsubscribed", entityType: "newsletter_subscriber", entityId: row.id });
  }
  return "unsubscribed";
}
