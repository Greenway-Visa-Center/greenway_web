import { z } from "zod";
import { isLkPhone } from "@/lib/phone";
import { FESTIVAL_DEFAULTS, festivalsSchema } from "@/lib/festivals";

/*
 * Editable site settings (docs/BACKEND-PLAN.md §4.2, "Site settings").
 * Shared by the admin forms (validation) and the public site (reading + defaults).
 * The defaults are what the site shows until staff save their own values, and the
 * fallback if the database is ever unreachable.
 */

/* ---------- Helpers ---------- */

const optionalUrl = z.union([z.literal(""), z.url({ protocol: /^https?$/, message: "Enter a full link starting with https://" })]);
/** Sri Lankan phone numbers as people write them: "037 7 100 170", "077 6 450 100", "+94 77 645 0100" */
const lkPhone = z.string().trim().refine(isLkPhone, "Enter a Sri Lankan number, e.g. 077 123 4567");

/** "077 6 450 100" → "94776450100" (for wa.me and tel: links) */
export function lkDigits(phone: string) {
  const d = phone.replace(/\D/g, "");
  return d.startsWith("0") ? `94${d.slice(1)}` : d;
}

/* ---------- Contact & social ---------- */

export const contactSchema = z.object({
  officePhone: lkPhone,
  whatsapp: lkPhone,
  email: z.string().trim().email("Enter a valid email address"),
  address: z.string().trim().min(5, "Enter the office address").max(160),
  mapsUrl: z.url({ protocol: /^https?$/, message: "Paste the Google Maps link (Share → Copy link)" }),
  mapEmbedUrl: z
    .string()
    .trim()
    .refine((v) => v.startsWith("https://www.google.com/maps/embed"), "Paste the src from Google Maps → Share → Embed a map"),
  facebookUrl: optionalUrl,
  instagramUrl: optionalUrl,
  tiktokUrl: optionalUrl,
});
export type ContactSettings = z.infer<typeof contactSchema>;

/* ---------- Opening hours ---------- */

export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type Day = (typeof DAYS)[number];
export const DAY_LABELS: Record<Day, { short: string; long: string; schema: string }> = {
  mon: { short: "Mon", long: "Monday", schema: "Monday" },
  tue: { short: "Tue", long: "Tuesday", schema: "Tuesday" },
  wed: { short: "Wed", long: "Wednesday", schema: "Wednesday" },
  thu: { short: "Thu", long: "Thursday", schema: "Thursday" },
  fri: { short: "Fri", long: "Friday", schema: "Friday" },
  sat: { short: "Sat", long: "Saturday", schema: "Saturday" },
  sun: { short: "Sun", long: "Sunday", schema: "Sunday" },
};

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a time like 08:30");
const daySchema = z
  .object({ open: z.boolean(), from: time, to: time })
  .refine((d) => !d.open || d.from < d.to, { message: "Closing time must be after opening time", path: ["to"] });

export const hoursSchema = z.object({
  days: z.object(Object.fromEntries(DAYS.map((d) => [d, daySchema])) as Record<Day, typeof daySchema>),
  /** Shown under the hours, e.g. "Closed Sundays & public holidays" */
  note: z.string().trim().max(120),
});
export type HoursSettings = z.infer<typeof hoursSchema>;

/* ---------- Key figures ---------- */

export const figuresSchema = z.object({
  heritageYears: z.coerce.number().int().min(1, "Enter a number of years").max(200),
});
export type FiguresSettings = z.infer<typeof figuresSchema>;


/* ---------- Notifications ---------- */

export const notificationsSchema = z.object({
  staffEmails: z.array(z.string().trim().email("One of the addresses isn't valid")).max(10, "Use at most ten addresses"),
});
export type NotificationsSettings = z.infer<typeof notificationsSchema>;

/* ---------- All groups ---------- */

export const SETTINGS_SCHEMAS = {
  contact: contactSchema,
  hours: hoursSchema,
  figures: figuresSchema,
  notifications: notificationsSchema,
  /** Admin → Festival themes (lib/festivals.ts) */
  festivals: festivalsSchema,
} as const;
export type SettingsKey = keyof typeof SETTINGS_SCHEMAS;
export type SiteSettings = { [K in SettingsKey]: z.infer<(typeof SETTINGS_SCHEMAS)[K]> };

// A new object per day: sharing one object would make a change to one day change them all
const weekday = () => ({ open: true, from: "08:00", to: "17:00" });

export const SETTINGS_DEFAULTS: SiteSettings = {
  contact: {
    officePhone: "037 7 100 170",
    whatsapp: "077 6 450 100",
    // The business inbox. Change it in Admin → Site settings → Contact; never use a personal address here,
    // because this default is public (footer, contact page, Privacy Policy, Google structured data).
    email: "info@greenwayvisacenter.lk",
    address: "No. 67 Colombo Road, Kurunegala",
    mapsUrl: "https://maps.google.com/?cid=14128102534659002021",
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3760.090597180259!2d80.36135707476261!3d7.484970692526993!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae33b006a2e23ab%3A0xc4111a66c0a54ea5!2sGreenway%20Visa%20Center!5e1!3m2!1sen!2slk!4v1794713938937!5m2!1sen!2slk",
    facebookUrl: "https://www.facebook.com/greenwayagencies0788/",
    instagramUrl: "https://www.instagram.com/greenwayvisacenter/",
    tiktokUrl: "https://www.tiktok.com/@greenwayvisacenter",
  },
  hours: {
    days: { mon: weekday(), tue: weekday(), wed: weekday(), thu: weekday(), fri: weekday(), sat: weekday(), sun: { open: false, from: "08:00", to: "17:00" } },
    note: "Closed Sundays & public holidays",
  },
  figures: { heritageYears: 40 },
  notifications: { staffEmails: [] },
  festivals: FESTIVAL_DEFAULTS,
};

/* ---------- Derived values used across the site ---------- */

/** "08:00" → "8:00 AM" */
export function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h < 12 ? "AM" : "PM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Groups consecutive days with the same hours: "Mon–Sat, 8:00 AM – 5:00 PM" (or several groups joined with " · "). */
export function formatHours(hours: HoursSettings) {
  const groups: { from: Day; to: Day; time: string }[] = [];
  for (const d of DAYS) {
    const day = hours.days[d];
    if (!day.open) continue;
    const t = `${formatTime(day.from)} – ${formatTime(day.to)}`;
    const last = groups.at(-1);
    if (last && last.time === t && DAYS.indexOf(last.to) === DAYS.indexOf(d) - 1) last.to = d;
    else groups.push({ from: d, to: d, time: t });
  }
  if (groups.length === 0) return "By appointment";
  return groups
    .map((g) => `${DAY_LABELS[g.from].short}${g.from === g.to ? "" : `–${DAY_LABELS[g.to].short}`}, ${g.time}`)
    .join(" · ");
}

/** Open days only, grouping consecutive days whatever their hours: "Mon–Sat", "Mon–Fri · Sun", "" if none. */
export function formatOpenDays(hours: HoursSettings) {
  const groups: { from: Day; to: Day }[] = [];
  for (const d of DAYS) {
    if (!hours.days[d].open) continue;
    const last = groups.at(-1);
    if (last && DAYS.indexOf(last.to) === DAYS.indexOf(d) - 1) last.to = d;
    else groups.push({ from: d, to: d });
  }
  return groups.map((g) => `${DAY_LABELS[g.from].short}${g.from === g.to ? "" : `–${DAY_LABELS[g.to].short}`}`).join(" · ");
}

/** "8:00 AM – 5:00 PM" when every open day has the same hours, otherwise null. */
export function formatCommonTimes(hours: HoursSettings) {
  const times = new Set(DAYS.filter((d) => hours.days[d].open).map((d) => `${formatTime(hours.days[d].from)} – ${formatTime(hours.days[d].to)}`));
  return times.size === 1 ? [...times][0]! : null;
}

/** schema.org openingHoursSpecification for Google */
export function openingHoursSpecification(hours: HoursSettings) {
  const byTime = new Map<string, string[]>();
  for (const d of DAYS) {
    const day = hours.days[d];
    if (!day.open) continue;
    const key = `${day.from}-${day.to}`;
    byTime.set(key, [...(byTime.get(key) ?? []), DAY_LABELS[d].schema]);
  }
  return [...byTime].map(([key, dayOfWeek]) => {
    const [opens, closes] = key.split("-");
    return { "@type": "OpeningHoursSpecification", dayOfWeek, opens, closes };
  });
}

/** The contact details in the shape the site's components use. */
export type ContactInfo = {
  name: string;
  address: string;
  hours: string;
  /** Open days only, e.g. "Mon–Sat" ("" if the office has no open days) */
  openDays: string;
  /** e.g. "8:00 AM – 5:00 PM" if every open day has the same hours, else null */
  openTimes: string | null;
  hoursNote: string;
  phoneDisplay: string;
  phoneHref: string;
  /** "+94377100170", for structured data */
  phoneE164: string;
  email: string;
  whatsappDisplay: string;
  whatsappHref: string;
  mapsHref: string;
  mapEmbedSrc: string;
  facebookHref: string;
  instagramHref: string;
  tiktokHref: string;
  /** Years of Greenway Group heritage, e.g. 40 (shown as "40+") */
  heritageYears: number;
};

export function deriveContact(s: Pick<SiteSettings, "contact" | "hours" | "figures">): ContactInfo {
  const c = s.contact;
  return {
    name: "Greenway Visa Center",
    address: c.address,
    hours: formatHours(s.hours),
    openDays: formatOpenDays(s.hours),
    openTimes: formatCommonTimes(s.hours),
    hoursNote: s.hours.note,
    phoneDisplay: c.officePhone,
    phoneHref: `tel:+${lkDigits(c.officePhone)}`,
    phoneE164: `+${lkDigits(c.officePhone)}`,
    email: c.email,
    whatsappDisplay: c.whatsapp,
    whatsappHref: `https://wa.me/${lkDigits(c.whatsapp)}`,
    mapsHref: c.mapsUrl,
    mapEmbedSrc: c.mapEmbedUrl,
    facebookHref: c.facebookUrl,
    instagramHref: c.instagramUrl,
    tiktokHref: c.tiktokUrl,
    heritageYears: s.figures.heritageYears,
  };
}

export const DEFAULT_CONTACT = deriveContact(SETTINGS_DEFAULTS);
