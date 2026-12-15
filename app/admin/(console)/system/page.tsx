import type { Metadata } from "next";
import { and, count, desc, eq, lt, ne, sql } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, PageHeader, Panel } from "@/components/admin/ui";
import { SystemControls } from "@/components/admin/system-controls";
import { requirePermission } from "@/lib/auth-guard";
import { db } from "@/lib/db";
import { user } from "@/lib/db/auth-schema";
import { auditLog, inquiries, media } from "@/lib/db/schema";
import { mailStatus } from "@/lib/mailer";
import { loadSystemFresh } from "@/lib/system";
import { loadSettingsFresh } from "@/lib/settings";

export const metadata: Metadata = { title: "System" };

const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA";

type Check = { label: string; status: "ok" | "warn" | "error"; detail: string };

export default async function SystemPage() {
  await requirePermission("system.manage");

  const checks: Check[] = [];

  // Database
  let staffCount = 0;
  let inquiryCount = 0;
  try {
    const started = performance.now();
    await db.execute(sql`select 1`);
    const ms = Math.round(performance.now() - started);
    [[{ n: staffCount }], [{ n: inquiryCount }]] = await Promise.all([db.select({ n: count() }).from(user), db.select({ n: count() }).from(inquiries)]);
    checks.push({ label: "Database", status: ms > 800 ? "warn" : "ok", detail: `Connected · ${ms} ms round trip` });
  } catch (e) {
    checks.push({ label: "Database", status: "error", detail: e instanceof Error ? e.message : "Unreachable" });
  }

  // Email
  const mail = mailStatus();
  const mailLabel = mail.provider === "smtp" ? "Email (Google Workspace)" : mail.provider === "resend" ? "Email (Resend)" : "Email";
  checks.push(
    !mail.provider
      ? { label: mailLabel, status: "error", detail: "No email service is set up (SMTP_USER/SMTP_PASS or RESEND_API_KEY): no emails are sent" }
      : mail.warning
        ? { label: mailLabel, status: "warn", detail: mail.warning }
        : { label: mailLabel, status: "ok", detail: `Sending as ${mail.from}` },
  );
  const savedRecipients = await loadSettingsFresh()
    .then((s) => s.notifications.staffEmails)
    .catch(() => [] as string[]);
  checks.push(
    savedRecipients.length
      ? { label: "Enquiry alerts", status: "ok", detail: `Sent to ${savedRecipients.length} address(es) from Site settings → Notifications` }
      : process.env.STAFF_NOTIFY_EMAILS
        ? { label: "Enquiry alerts", status: "ok", detail: `Sent to ${process.env.STAFF_NOTIFY_EMAILS.split(",").length} address(es) from STAFF_NOTIFY_EMAILS` }
        : { label: "Enquiry alerts", status: "warn", detail: "No recipients: add them in Site settings → Notifications" },
  );

  // Bot protection
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  checks.push(
    !siteKey || !process.env.TURNSTILE_SECRET_KEY
      ? { label: "Bot protection (Turnstile)", status: "error", detail: "Keys are not set: the bot check is skipped" }
      : siteKey === TURNSTILE_TEST_SITE_KEY
        ? { label: "Bot protection (Turnstile)", status: "warn", detail: "Using Cloudflare's test keys (always pass). Use real keys before launch." }
        : { label: "Bot protection (Turnstile)", status: "ok", detail: "Real keys configured" },
  );

  // Rate limiting / auth
  checks.push(
    process.env.HASH_SECRET
      ? { label: "Rate limiting", status: "ok", detail: "HASH_SECRET set" }
      : { label: "Rate limiting", status: "warn", detail: "HASH_SECRET is not set: using a built-in value" },
  );
  checks.push(
    process.env.BETTER_AUTH_SECRET && process.env.BETTER_AUTH_URL
      ? { label: "Staff login", status: "ok", detail: `Base URL ${process.env.BETTER_AUTH_URL}` }
      : { label: "Staff login", status: "error", detail: "BETTER_AUTH_SECRET or BETTER_AUTH_URL is not set" },
  );


  // Phase 8: daily job, retention, storage
  const [system, [lastCleanup], [{ n: oldOpen }], [store]] = await Promise.all([
    loadSystemFresh(),
    db.select({ at: auditLog.createdAt, summary: auditLog.summary }).from(auditLog).where(eq(auditLog.action, "system.cleanup")).orderBy(desc(auditLog.createdAt)).limit(1),
    loadSystemFresh().then((s) =>
      db.select({ n: count() }).from(inquiries).where(and(ne(inquiries.status, "Closed"), lt(inquiries.updatedAt, sql`now() - make_interval(years => ${sql.raw(String(s.retentionYears))})`))),
    ),
    db.select({ images: count(), bytes: sql<string>`coalesce(sum(${media.bytes}), 0)` }).from(media),
  ]);
  checks.push(
    process.env.CRON_SECRET
      ? { label: "Daily clean-up job", status: lastCleanup && Date.now() - lastCleanup.at.getTime() < 36 * 3600_000 ? "ok" : "warn", detail: lastCleanup ? `Last run ${formatDateTime(lastCleanup.at)}` : "Not run yet (runs daily at 00:05 once deployed on Vercel)" }
      : { label: "Daily clean-up job", status: "warn", detail: "CRON_SECRET is not set: the daily job can't run (set it in Vercel at deployment)" },
  );
  if (system.maintenance) checks.unshift({ label: "Maintenance mode", status: "error", detail: "ON: public forms are paused. Turn it off below when you're done." });

  const variant = { ok: "mint", warn: "cream", error: "error" } as const;
  const label = { ok: "OK", warn: "Check", error: "Problem" } as const;

  return (
    <>
      <PageHeader title="System" description="Technical health, data retention and maintenance. Super admins only." />
      <Panel title="Health checks">
        <ul className="flex flex-col divide-y divide-[#EEEAE0]">
          {checks.map((c) => (
            <li key={c.label} className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm">
              <span>
                <strong className="block text-heading">{c.label}</strong>
                <span className="text-muted">{c.detail}</span>
              </span>
              <Badge variant={variant[c.status]}>{label[c.status]}</Badge>
            </li>
          ))}
        </ul>
      </Panel>

      <SystemControls
        initial={system}
        lastCleanup={lastCleanup ? `${formatDateTime(lastCleanup.at)}: ${lastCleanup.summary}` : null}
        oldOpenEnquiries={oldOpen}
      />

      <Panel title="Numbers">
        <p className="text-sm text-muted">
          {staffCount} staff accounts · {inquiryCount} enquiries · {store.images} uploaded images ({(Number(store.bytes) / 1024 / 1024).toFixed(1)} MB) · environment: {process.env.CONTEXT ?? process.env.VERCEL_ENV ?? process.env.NODE_ENV}
        </p>
      </Panel>
    </>
  );
}
