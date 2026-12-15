"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { logActivity } from "@/lib/audit";
import { assertPermission, ForbiddenError } from "@/lib/auth-guard";
import { db } from "@/lib/db";
import { closures, siteSettings } from "@/lib/db/schema";
import { loadSettingsFresh } from "@/lib/settings";
import { refreshPublicSite } from "@/lib/settings/refresh";
import { SETTINGS_SCHEMAS, type SettingsKey } from "@/lib/settings/schema";

/* Admin → Site settings. Every save is validated with the same schema the website reads with. */

export type SettingsResult = { ok: true } | { ok: false; error: string; fieldErrors?: Record<string, string> };

const LABELS: Record<SettingsKey, string> = {
  contact: "contact details",
  hours: "opening hours",
  figures: "key figures",
  notifications: "enquiry alert recipients",
  festivals: "festival themes",
};

/** Which fields changed, for the activity log (values only for short, non-personal fields). */
function changedFields(before: Record<string, unknown>, after: Record<string, unknown>) {
  return Object.keys(after).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(after[k]));
}

export async function saveSettings(key: SettingsKey, value: unknown): Promise<SettingsResult> {
  try {
    // Festival themes are website content, managed alongside promotions (Admin → Festival themes)
    const actor = await assertPermission(key === "notifications" ? "settings.notifications" : key === "festivals" ? "content.manage" : "settings.manage");
    const schema = SETTINGS_SCHEMAS[key];
    if (!schema) return { ok: false, error: "Unknown settings group." };

    const parsed = schema.safeParse(value);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
      return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
    }

    const before = (await loadSettingsFresh())[key] as Record<string, unknown>;
    const data = parsed.data as Record<string, unknown>;
    const changed = changedFields(before, data);
    if (changed.length === 0) return { ok: true };

    await db
      .insert(siteSettings)
      .values({ key, value: data, updatedBy: actor.id })
      .onConflictDoUpdate({ target: siteSettings.key, set: { value: data, updatedBy: actor.id, updatedAt: new Date() } });

    await logActivity({
      actorId: actor.id,
      action: `settings.${key}`,
      summary: `Updated ${LABELS[key]} (${changed.join(", ")})`,
      entityType: "settings",
      entityId: key,
      details: { changed },
    });
    refreshPublicSite("settings");
    return { ok: true };
  } catch (e) {
    if (e instanceof ForbiddenError) return { ok: false, error: e.message };
    console.error("[settings]", e);
    return { ok: false, error: "Couldn't save. Please try again." };
  }
}

/* ---------- Closures ---------- */

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date");
const closureSchema = z
  .object({
    startsOn: isoDate,
    endsOn: isoDate,
    message: z.string().trim().min(3, "Say why, e.g. Vesak Poya").max(80, "Keep it under 80 characters"),
  })
  .refine((c) => c.endsOn >= c.startsOn, { message: "The last day can't be before the first day", path: ["endsOn"] });

export async function addClosure(input: z.input<typeof closureSchema>): Promise<SettingsResult> {
  try {
    const actor = await assertPermission("settings.manage");
    const parsed = closureSchema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
      return { ok: false, error: "Please fix the highlighted fields.", fieldErrors };
    }
    const [row] = await db.insert(closures).values({ ...parsed.data, createdBy: actor.id }).returning({ id: closures.id });
    await logActivity({ actorId: actor.id, action: "closure.add", summary: `Added closure ${parsed.data.startsOn}${parsed.data.endsOn !== parsed.data.startsOn ? ` to ${parsed.data.endsOn}` : ""}: ${parsed.data.message}`, entityType: "closure", entityId: row.id });
    refreshPublicSite("closures");
    return { ok: true };
  } catch (e) {
    if (e instanceof ForbiddenError) return { ok: false, error: e.message };
    console.error("[closures]", e);
    return { ok: false, error: "Couldn't save. Please try again." };
  }
}

export async function deleteClosure(id: string): Promise<SettingsResult> {
  try {
    const actor = await assertPermission("settings.manage");
    const [row] = await db.delete(closures).where(eq(closures.id, z.uuid().parse(id))).returning();
    if (row) {
      await logActivity({ actorId: actor.id, action: "closure.delete", summary: `Removed closure ${row.startsOn}: ${row.message}`, entityType: "closure", entityId: row.id });
    }
    refreshPublicSite("closures");
    return { ok: true };
  } catch (e) {
    if (e instanceof ForbiddenError) return { ok: false, error: e.message };
    console.error("[closures]", e);
    return { ok: false, error: "Couldn't remove it. Please try again." };
  }
}
