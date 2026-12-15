import { z } from "zod";

/*
 * Festival themes (Admin → Festival themes). Each festival has artwork and animation designed in code
 * (components/festive/themes/*); staff choose when it shows (a yearly date window, Sri Lanka time) and
 * which of its effects are on. The browser decides what's live today, like promotions, so cached pages
 * switch on and off on the right day without a rebuild.
 *
 * Adding a festival: add it to FESTIVALS and FESTIVAL_DEFAULTS, add its theme module, and register the
 * module in components/festive/festival-provider.tsx.
 */

/** Where a theme can appear on the site. A festival lists only the effects it has artwork for. */
export type EffectKey = "falling" | "lights" | "greeting" | "footer" | "stamp" | "logo" | "surprise" | "stars";

export type FestivalDef = {
  name: string;
  /** One line for the console */
  blurb: string;
  effects: { key: EffectKey; label: string; hint: string }[];
};

export const FESTIVALS = {
  christmas: {
    name: "Christmas",
    blurb: "Gentle snow, twinkling lights and a touch of pine.",
    effects: [
      { key: "falling", label: "Gentle snowfall", hint: "Sparse flakes drift down every page. Visitors can switch it off." },
      { key: "lights", label: "String of lights", hint: "Small twinkling bulbs hang under the header." },
      { key: "greeting", label: "Greeting bar", hint: "Your message in a thin bar above the header." },
      { key: "footer", label: "Snowy footer", hint: "Snow along the footer's top edge, with a pine branch and baubles." },
      { key: "stamp", label: "Festive stamp", hint: "The \"Received\" stamp after an enquiry gets a holly sprig and a greeting." },
      { key: "logo", label: "Santa hat on the logo", hint: "A small hat on the logo mark in the header." },
      { key: "surprise", label: "Snowflake surprise", hint: "A small snowflake on the home page; clicking it bursts into sparkles." },
      { key: "stars", label: "Twinkling stars", hint: "Soft stars in the dark part of the home page's top section." },
    ],
  },
  newYear: {
    name: "New Year",
    blurb: "Gold confetti, a firework burst and warm gold lights.",
    effects: [
      { key: "falling", label: "Gold confetti", hint: "A little gold and green confetti flutters down. Visitors can switch it off." },
      { key: "lights", label: "Gold lights", hint: "Warm gold and white bulbs hang under the header." },
      { key: "greeting", label: "Greeting bar", hint: "Your message in a thin bar above the header." },
      { key: "stamp", label: "Festive stamp", hint: "The \"Received\" stamp after an enquiry gets a gold star and a greeting." },
      { key: "surprise", label: "Firework", hint: "A firework bursts once on the home page; the small spark can be clicked for more." },
      { key: "stars", label: "Twinkling stars", hint: "Soft stars in the dark part of the home page's top section." },
    ],
  },
} as const satisfies Record<string, FestivalDef>;

export type FestivalId = keyof typeof FESTIVALS;
export const FESTIVAL_IDS = Object.keys(FESTIVALS) as FestivalId[];

/* ---------- Settings ---------- */

/** "MM-DD": the window repeats every year. A window may cross New Year, e.g. 12-31 to 01-02. */
const monthDay = z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, "Choose a date");

const festivalSettingSchema = z.object({
  enabled: z.boolean(),
  startsOn: monthDay,
  endsOn: monthDay,
  effects: z.record(z.string(), z.boolean()),
  greeting: z.string().trim().max(140, "Keep it under 140 characters"),
  linkLabel: z.string().trim().max(40, "Keep it under 40 characters"),
  linkHref: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === "" || (v.startsWith("/") && !v.startsWith("//")) || v.startsWith("https://"), "Use a page on this site (starting with /) or a full https:// link"),
});
export type FestivalSetting = z.infer<typeof festivalSettingSchema>;

const allOn = (id: FestivalId) => Object.fromEntries(FESTIVALS[id].effects.map((e) => [e.key, true]));

export const FESTIVAL_DEFAULTS: Record<FestivalId, FestivalSetting> = {
  christmas: {
    enabled: false,
    startsOn: "12-01",
    endsOn: "12-26",
    effects: allOn("christmas"),
    greeting: "Season's greetings from all of us at Greenway Visa Center.",
    linkLabel: "Holiday opening hours",
    linkHref: "/contact",
  },
  newYear: {
    enabled: false,
    startsOn: "12-31",
    endsOn: "01-02",
    effects: allOn("newYear"),
    greeting: "Happy New Year! Here's to new journeys in {year}.",
    linkLabel: "Plan yours",
    linkHref: "/#book",
  },
};

// Each festival falls back to its defaults if it's missing (e.g. one added after the settings were saved)
export const festivalsSchema = z.object(
  Object.fromEntries(FESTIVAL_IDS.map((id) => [id, festivalSettingSchema.default(FESTIVAL_DEFAULTS[id])])) as {
    [K in FestivalId]: z.ZodDefault<typeof festivalSettingSchema>;
  },
);
export type FestivalsSettings = Record<FestivalId, FestivalSetting>;

/* ---------- What the public site receives ---------- */

export type PublicFestival = {
  id: FestivalId;
  enabled: boolean;
  startsOn: string;
  endsOn: string;
  effects: EffectKey[];
  greeting: string;
  linkLabel: string;
  linkHref: string;
};

/** Only the effects each festival actually has, and only those switched on. */
export function toPublicFestivals(stored: FestivalsSettings | undefined): PublicFestival[] {
  const s = { ...FESTIVAL_DEFAULTS, ...stored };
  return FESTIVAL_IDS.map((id) => ({
    id,
    enabled: s[id].enabled,
    startsOn: s[id].startsOn,
    endsOn: s[id].endsOn,
    effects: FESTIVALS[id].effects.map((e) => e.key).filter((k) => s[id].effects[k] !== false),
    greeting: s[id].greeting,
    linkLabel: s[id].linkLabel,
    linkHref: s[id].linkHref,
  }));
}

/* ---------- Dates ---------- */

/** Today as "MM-DD" and the year, in Sri Lanka time. */
export function colomboToday(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return { monthDay: `${parts.month}-${parts.day}`, year: Number(parts.year) };
}

export function inWindow(md: string, startsOn: string, endsOn: string) {
  return startsOn <= endsOn ? md >= startsOn && md <= endsOn : md >= startsOn || md <= endsOn;
}

/** Days in a window (approximate, for choosing between overlapping festivals). */
function windowLength(startsOn: string, endsOn: string) {
  const day = (md: string) => {
    const [m, d] = md.split("-").map(Number);
    return (m - 1) * 31 + d;
  };
  const len = day(endsOn) - day(startsOn);
  return len >= 0 ? len : len + 12 * 31;
}

/** The festival live on `md`: enabled and in its window. If windows overlap, the shorter (more specific) one wins. */
export function activeFestival<T extends { enabled: boolean; startsOn: string; endsOn: string }>(list: T[], md: string): T | null {
  const live = list.filter((f) => f.enabled && inWindow(md, f.startsOn, f.endsOn));
  live.sort((a, b) => windowLength(a.startsOn, a.endsOn) - windowLength(b.startsOn, b.endsOn));
  return live[0] ?? null;
}

/** "{year}" in a greeting becomes the year being celebrated: next year during late December (for New Year). */
export function fillGreeting(text: string, today = colomboToday()) {
  const year = today.monthDay >= "12-15" ? today.year + 1 : today.year;
  return text.replaceAll("{year}", String(year));
}

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;

/** "12-01" → "1 December" */
export function formatMonthDay(md: string) {
  const [m, d] = md.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}
