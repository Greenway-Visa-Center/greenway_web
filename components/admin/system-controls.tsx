"use client";

import { useState, useTransition } from "react";
import { cleanupNow, clearSiteCache, saveSystemSettings, sendTestEmail, type SystemResult } from "@/app/admin/(console)/system/actions";
import { adminControl, Notice, Panel } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import type { SystemSettings } from "@/lib/system";
import { cn } from "@/lib/utils";

export function SystemControls({ initial, lastCleanup, oldOpenEnquiries }: { initial: SystemSettings; lastCleanup: string | null; oldOpenEnquiries: number }) {
  const [v, setV] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [result, setResult] = useState<SystemResult | null>(null);
  const [pending, start] = useTransition();
  const act = (fn: () => Promise<SystemResult>, onOk?: () => void) =>
    start(async () => {
      setResult(null);
      const r = await fn();
      setResult(r);
      if (r.ok) onOk?.();
    });
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);

  return (
    <>
      {result && (result.ok ? <Notice tone="success">{result.message}{result.report && <> Deleted: {result.report.closedEnquiries} closed and {result.report.staleOpenEnquiries} abandoned open enquiries, {result.report.pendingSubscribers} unconfirmed and {result.report.unsubscribedSubscribers} unsubscribed newsletter sign-ups, {result.report.activityEntries} old activity entries, {result.report.unusedImages} unused images.</>}</Notice> : <Notice tone="error">{result.error}</Notice>)}

      <Panel title="Data retention" description="How long personal data is kept. The Privacy Policy shows this period automatically. Confirm it with your legal adviser.">
        <div className="flex flex-col gap-4">
          <label className="flex max-w-xs flex-col gap-1.5 text-sm font-semibold">
            Delete closed enquiries after
            <span className="flex items-center gap-2">
              <input type="number" min={1} max={10} value={v.retentionYears} onChange={(e) => setV({ ...v, retentionYears: Number(e.target.value) })} className={cn(adminControl, "w-24")} />
              <span className="font-normal">years without changes</span>
            </span>
          </label>
          <ul className="list-disc pl-5 text-[13px] text-muted">
            <li>Newsletter sign-ups never confirmed: deleted after 30 days. Unsubscribed addresses: after 1 year.</li>
            <li>Activity log: 1 year. Expired logins and security counters: daily. Unused uploaded images: after 1 day.</li>
            <li>
              <strong>Closed</strong> enquiries: deleted after {saved.retentionYears} {saved.retentionYears === 1 ? "year" : "years"} with no activity (no change and no new note).
              Enquiries <strong>never closed</strong>: deleted after {saved.retentionYears * 2} years with no activity, so they aren&apos;t kept forever.{" "}
              {oldOpenEnquiries > 0 ? <strong className="text-gold-text">{oldOpenEnquiries} open enquiries have had no change for {saved.retentionYears}+ years: close them (or delete them) in Inquiries.</strong> : "No old enquiries are left open."}
            </li>
          </ul>
          <p className="text-[13px] text-muted">Runs every day at 00:05 (Sri Lanka time) once the site is deployed. Last run: {lastCleanup ?? "never"}.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" disabled={pending} onClick={() => window.confirm("Run the clean-up now? Data past its retention period is deleted permanently.") && act(cleanupNow)}>
              Run clean-up now
            </Button>
          </div>
        </div>
      </Panel>

      <Panel title="Maintenance mode" description="Pauses the contact form, eligibility check and newsletter sign-up (they ask visitors to WhatsApp or call instead). Use it during database work. The rest of the website stays up.">
        <label className={cn("flex items-start gap-2.5 rounded-xl border p-3 text-sm", v.maintenance ? "border-error-border bg-error-bg" : "border-[#EEEAE0]")}>
          <input type="checkbox" checked={v.maintenance} onChange={(e) => setV({ ...v, maintenance: e.target.checked })} className="mt-0.5 size-5 accent-primary" />
          <span><strong className="block text-heading">Pause public forms</strong><span className="text-muted">Visitors see a friendly message with your WhatsApp and phone number.</span></span>
        </label>
      </Panel>

      <div className="flex flex-wrap gap-2">
        <Button disabled={pending || !dirty} onClick={() => act(() => saveSystemSettings(v), () => setSaved(v))}>{pending ? "Saving…" : "Save retention and maintenance settings"}</Button>
      </div>

      <Panel title="Email" description="Sends a test email to your own address using the live settings, so you can check delivery (and that it doesn't land in Spam) after changing the email settings.">
        <Button variant="outline" size="sm" disabled={pending} onClick={() => act(sendTestEmail)}>Send me a test email</Button>
      </Panel>

      <Panel title="Website cache" description="Pages are pre-built for speed and refresh automatically when staff save in the console. If someone changed the database directly, clear the cache so every page is rebuilt from the latest data.">
        <Button variant="outline" size="sm" disabled={pending} onClick={() => act(clearSiteCache)}>Clear website cache</Button>
      </Panel>
    </>
  );
}
