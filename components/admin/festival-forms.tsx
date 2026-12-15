"use client";

import { useState, useTransition } from "react";
import { saveSettings, type SettingsResult } from "@/app/admin/(console)/settings/actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { adminControl, Notice, Panel } from "@/components/admin/ui";
import { ArrowUpRightIcon } from "@/components/icons";
import {
  activeFestival,
  FESTIVAL_IDS,
  FESTIVALS,
  fillGreeting,
  formatMonthDay,
  inWindow,
  MONTHS,
  type FestivalId,
  type FestivalSetting,
  type FestivalsSettings,
} from "@/lib/festivals";
import { cn } from "@/lib/utils";

/* Admin → Festival themes. One form for all festivals; saved as the "festivals" site setting. */

export function FestivalForms({ initial, today }: { initial: FestivalsSettings; today: string }) {
  const [saved, setSaved] = useState(initial);
  const [value, setValue] = useState(initial);
  const [pending, start] = useTransition();
  const [result, setResult] = useState<SettingsResult | null>(null);
  const dirty = JSON.stringify(value) !== JSON.stringify(saved);

  const set = (id: FestivalId, patch: Partial<FestivalSetting>) => setValue((v) => ({ ...v, [id]: { ...v[id], ...patch } }));
  const fieldError = (path: string) => (result && !result.ok ? result.fieldErrors?.[path] : undefined);

  const live = activeFestival(
    FESTIVAL_IDS.map((id) => ({ id, ...saved[id] })),
    today,
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          setResult(null);
          const r = await saveSettings("festivals", value);
          setResult(r);
          if (r.ok) setSaved(value);
        });
      }}
      className="flex flex-col gap-5"
    >
      <Notice>
        {live ? (
          <>
            <strong>{FESTIVALS[live.id].name}</strong> is showing on the website now.
          </>
        ) : (
          <>No festival theme is showing on the website today.</>
        )}{" "}
        Use <strong>Preview</strong> to see a theme on the website before its dates (it shows the saved settings, in your browser only).
      </Notice>

      {FESTIVAL_IDS.map((id) => (
        <FestivalPanel key={id} id={id} value={value[id]} saved={saved[id]} today={today} liveId={live?.id ?? null} set={(p) => set(id, p)} fieldError={(f) => fieldError(`${id}.${f}`)} />
      ))}

      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-3 rounded-2xl border border-[#E6E2D8] bg-white/95 px-5 py-3.5 shadow-[0_-10px_30px_-20px_rgb(11_59_44/0.4)] backdrop-blur">
        <Button type="submit" disabled={pending || !dirty}>{pending ? "Saving…" : "Save changes"}</Button>
        {result?.ok && !dirty && <span role="status" className="text-sm font-semibold text-primary">Saved. The website is updated.</span>}
        {result && !result.ok && <span role="alert" className="text-sm font-semibold text-error">{result.error}</span>}
        {dirty && !pending && <span className="text-[13px] text-muted">Unsaved changes</span>}
      </div>
    </form>
  );
}

function status(id: FestivalId, s: FestivalSetting, today: string, liveId: FestivalId | null) {
  if (!s.enabled) return { label: "Off", variant: "neutral" as const };
  if (liveId === id) return { label: "Showing now", variant: "mint" as const };
  if (inWindow(today, s.startsOn, s.endsOn)) return { label: `Waiting: ${FESTIVALS[liveId!]?.name ?? "another theme"} is showing`, variant: "cream" as const };
  return { label: `Scheduled from ${formatMonthDay(s.startsOn)}`, variant: "info" as const };
}

function FestivalPanel({
  id,
  value,
  saved,
  today,
  liveId,
  set,
  fieldError,
}: {
  id: FestivalId;
  value: FestivalSetting;
  saved: FestivalSetting;
  today: string;
  liveId: FestivalId | null;
  set: (patch: Partial<FestivalSetting>) => void;
  fieldError: (field: string) => string | undefined;
}) {
  const def = FESTIVALS[id];
  const st = status(id, saved, today, liveId);
  const p = `fest-${id}`;

  return (
    <Panel>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-xl text-heading">{def.name}</h2>
            <Badge variant={st.variant}>{st.label}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted">{def.blurb}</p>
        </div>
        <a
          href={`/?festival=${id}`}
          target="_blank"
          rel="noopener"
          className={cn(adminControl, "inline-flex items-center gap-1.5 px-3.5 font-semibold text-heading no-underline hover:bg-[#F3F0E8]")}
        >
          Preview <ArrowUpRightIcon size={15} />
        </a>
      </div>

      <div className="mt-5 flex flex-col gap-5">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" checked={value.enabled} onChange={(e) => set({ enabled: e.target.checked })} className="mt-0.5 size-5 accent-primary" />
          <span>
            <span className="block text-sm font-semibold text-heading">Show on the website between these dates, every year</span>
            <span className="block text-[13px] text-muted">Turn it off to skip this festival entirely.</span>
          </span>
        </label>

        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <MonthDayField label="From" id={`${p}-from`} value={value.startsOn} onChange={(v) => set({ startsOn: v })} error={fieldError("startsOn")} />
          <MonthDayField label="To (included)" id={`${p}-to`} value={value.endsOn} onChange={(v) => set({ endsOn: v })} error={fieldError("endsOn")} />
        </div>
        {value.endsOn < value.startsOn && (
          <p className="-mt-2 text-[13px] text-muted">Runs across New Year: {formatMonthDay(value.startsOn)} to {formatMonthDay(value.endsOn)} the following year.</p>
        )}

        <fieldset>
          <legend className="text-sm font-semibold text-heading">Effects</legend>
          <div className="mt-2.5 grid gap-2.5 md:grid-cols-2">
            {def.effects.map((e) => {
              const on = value.effects[e.key] !== false;
              return (
                <label key={e.key} className={cn("flex cursor-pointer items-start gap-3 rounded-[12px] border px-3.5 py-3", on ? "border-[#BFE0CC] bg-mint/50" : "border-[#E6E2D8]")}>
                  <input type="checkbox" checked={on} onChange={(ev) => set({ effects: { ...value.effects, [e.key]: ev.target.checked } })} className="mt-0.5 size-4.5 accent-primary" />
                  <span>
                    <span className="block text-sm font-semibold text-heading">{e.label}</span>
                    <span className="block text-[13px] leading-snug text-muted">{e.hint}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {value.effects.greeting !== false && (
          <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <TextField
              label="Greeting"
              id={`${p}-greeting`}
              value={value.greeting}
              onChange={(v) => set({ greeting: v })}
              error={fieldError("greeting")}
              hint={value.greeting.includes("{year}") ? `Shows as: ${fillGreeting(value.greeting)}` : "Tip: {year} shows the coming year."}
              maxLength={140}
            />
            <TextField label="Link text (optional)" id={`${p}-label`} value={value.linkLabel} onChange={(v) => set({ linkLabel: v })} error={fieldError("linkLabel")} maxLength={40} />
            <TextField label="Link address" id={`${p}-href`} value={value.linkHref} onChange={(v) => set({ linkHref: v })} error={fieldError("linkHref")} hint="e.g. /contact" />
          </div>
        )}
      </div>
    </Panel>
  );
}

function MonthDayField({ label, id, value, onChange, error }: { label: string; id: string; value: string; onChange: (v: string) => void; error?: string }) {
  const [m, d] = value.split("-").map(Number) as [number, number];
  const daysIn = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1] ?? 31;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="flex flex-col gap-1.5">
      <span id={`${id}-l`} className="text-sm font-semibold">{label}</span>
      <div className="flex gap-2" role="group" aria-labelledby={`${id}-l`}>
        <select aria-label={`${label}: day`} value={d} onChange={(e) => onChange(`${pad(m)}-${pad(Number(e.target.value))}`)} className={cn(adminControl, "w-20 px-2.5")}>
          {Array.from({ length: daysIn }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
        <select
          aria-label={`${label}: month`}
          value={m}
          onChange={(e) => {
            const nm = Number(e.target.value);
            const max = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][nm - 1]!;
            onChange(`${pad(nm)}-${pad(Math.min(d, max))}`);
          }}
          className={cn(adminControl, "w-40 px-2.5", error && "border-error")}
        >
          {MONTHS.map((name, i) => (
            <option key={name} value={i + 1}>{name}</option>
          ))}
        </select>
      </div>
      {error && <span className="text-[13px] text-error">{error}</span>}
    </div>
  );
}

function TextField({ label, id, value, onChange, error, hint, ...rest }: {
  label: string; id: string; value: string; onChange: (v: string) => void; error?: string; hint?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} className={cn(adminControl, "w-full", error && "border-error bg-error-bg")} {...rest} />
      {hint && !error && <span id={`${id}-h`} className="text-[12px] text-muted">{hint}</span>}
      {error && <span id={`${id}-e`} className="text-[13px] text-error">{error}</span>}
    </div>
  );
}
