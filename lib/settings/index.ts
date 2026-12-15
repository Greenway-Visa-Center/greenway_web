import "server-only";
import { unstable_cache } from "next/cache";
import { and, asc, count, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { closures, ieltsBatches, inquiries, siteSettings } from "@/lib/db/schema";
import { EMPTY_IELTS, todayInColombo, type IeltsOverview, type PublicBatch } from "@/lib/ielts";
import { deriveContact, SETTINGS_DEFAULTS, SETTINGS_SCHEMAS, type ContactInfo, type SettingsKey, type SiteSettings } from "./schema";

/*
 * Cached reads for the public site (docs/BACKEND-PLAN.md §5).
 * - Pages stay pre-built; these results are cached and tagged.
 * - Admin saves call updateTag(<tag>) + revalidatePath, so the next visitor sees the change.
 * - Date-sensitive data (closures, IELTS) also refreshes at least hourly.
 * - If the database is unreachable, the site uses the defaults instead of failing.
 */

export const CACHE_TAGS = { settings: "site-settings", closures: "closures", ielts: "ielts", eligibility: "eligibility", promotions: "promotions", content: "content", blog: "blog" } as const;

/* ---------- Settings ---------- */

/** Uncached read, for the admin console (always shows exactly what's saved). */
export async function loadSettingsFresh(): Promise<SiteSettings> {
  const rows = await db.select({ key: siteSettings.key, value: siteSettings.value }).from(siteSettings);
  const out = { ...SETTINGS_DEFAULTS } as Record<SettingsKey, unknown>;
  for (const row of rows) {
    const key = row.key as SettingsKey;
    const schema = SETTINGS_SCHEMAS[key];
    if (!schema) continue;
    const parsed = schema.safeParse(row.value);
    if (parsed.success) out[key] = parsed.data;
    else console.error(`[settings] stored "${key}" is invalid; using defaults`, parsed.error.issues[0]);
  }
  return out as SiteSettings;
}

// Bump the version when a settings group is added, so a copy cached before it existed isn't used
const readSettings = unstable_cache(loadSettingsFresh, ["site-settings-v2"], {
  tags: [CACHE_TAGS.settings],
  revalidate: 60 * 60 * 24,
});

export async function getSettings(): Promise<SiteSettings> {
  try {
    return await readSettings();
  } catch (e) {
    console.error("[settings] database unavailable; using defaults", e);
    return SETTINGS_DEFAULTS;
  }
}

export async function getContact(): Promise<ContactInfo> {
  return deriveContact(await getSettings());
}

/* ---------- Closures ---------- */

export type Closure = { id: string; startsOn: string; endsOn: string; message: string };

const readClosures = unstable_cache(
  async (today: string): Promise<Closure[]> =>
    db
      .select({ id: closures.id, startsOn: closures.startsOn, endsOn: closures.endsOn, message: closures.message })
      .from(closures)
      .where(gte(closures.endsOn, today))
      .orderBy(asc(closures.startsOn))
      .limit(20),
  ["closures-v1"],
  { tags: [CACHE_TAGS.closures], revalidate: 60 * 60 },
);

/** Current and upcoming closures (today onwards, Sri Lanka time). */
export async function getUpcomingClosures(): Promise<Closure[]> {
  try {
    return await readClosures(todayInColombo());
  } catch (e) {
    console.error("[settings] closures unavailable", e);
    return [];
  }
}

/** Closures worth announcing now: happening today or starting within `days` days. */
export function announceableClosures(list: Closure[], days = 14) {
  const today = todayInColombo();
  const limit = new Date(`${today}T00:00:00Z`);
  limit.setUTCDate(limit.getUTCDate() + days);
  const until = limit.toISOString().slice(0, 10);
  return list.filter((c) => c.startsOn <= until);
}

/* ---------- IELTS ---------- */

const readIelts = unstable_cache(
  async (today: string): Promise<IeltsOverview> => {
    const batches = await db
      .select()
      .from(ieltsBatches)
      .where(and(eq(ieltsBatches.registrationOpen, true), gte(ieltsBatches.startsOn, today)))
      .orderBy(asc(ieltsBatches.startsOn));
    if (batches.length === 0) return EMPTY_IELTS;

    const confirmed = await db
      .select({ batchId: inquiries.ieltsBatchId, n: count() })
      .from(inquiries)
      .where(eq(inquiries.ieltsRegistration, "registered"))
      .groupBy(inquiries.ieltsBatchId);
    const taken = new Map(confirmed.map((c) => [c.batchId, c.n]));

    const upcoming: PublicBatch[] = batches.map((b) => ({
      id: b.id,
      name: b.name,
      startsOn: b.startsOn,
      endsOn: b.endsOn,
      schedule: b.schedule,
      mode: b.mode,
      seatsLeft: Math.max(0, b.seats - (taken.get(b.id) ?? 0)),
      fee: b.showFee ? b.feeLkr : null,
    }));
    return { upcoming, next: upcoming.find((b) => b.seatsLeft > 0) ?? null };
  },
  ["ielts-v1"],
  { tags: [CACHE_TAGS.ielts], revalidate: 60 * 60 },
);

export async function getIeltsOverview(): Promise<IeltsOverview> {
  try {
    return await readIelts(todayInColombo());
  } catch (e) {
    console.error("[settings] IELTS batches unavailable", e);
    return EMPTY_IELTS;
  }
}

/** Open upcoming batches a visitor can say they are interested in (full ones included, marked as full). */
export async function getBookableBatches(): Promise<PublicBatch[]> {
  return (await getIeltsOverview()).upcoming;
}
