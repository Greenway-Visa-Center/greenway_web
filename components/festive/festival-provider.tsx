"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CloseIcon } from "@/components/icons";
import { EASE_OUT } from "@/components/motion/motion";
import { activeFestival, colomboToday, FESTIVALS, fillGreeting, type EffectKey, type FestivalId, type PublicFestival } from "@/lib/festivals";
import { cn } from "@/lib/utils";
import type { FestiveTheme } from "./types";

/*
 * Festival themes on the public site (Admin → Festival themes, lib/festivals.ts).
 * - Pages are cached, so the browser decides which festival is live today (Sri Lanka date).
 * - Nothing festive is downloaded unless a festival is live: each theme is its own code chunk.
 * - Everything renders after the page loads, so cached HTML is identical for everyone.
 * - Staff preview a theme with ?festival=<id> (kept for the browser tab; ?festival=off ends it).
 * - Visitors can switch the moving effects off; reduced-motion visitors get still decorations only.
 */

const THEMES: Record<FestivalId, () => Promise<{ theme: FestiveTheme }>> = {
  christmas: () => import("./themes/christmas"),
  newYear: () => import("./themes/new-year"),
};

const PREVIEW_KEY = "gvc-festival-preview";
const MOTION_KEY = "gvc-festive-motion";

type FestivalState = {
  festival: PublicFestival;
  theme: FestiveTheme;
  has: (effect: EffectKey) => boolean;
  /** Moving effects allowed (visitor choice and reduced-motion preference) */
  motion: boolean;
  /** The visitor switched moving effects off */
  motionOff: boolean;
  toggleMotion: () => void;
  reducedMotion: boolean;
  preview: boolean;
  exitPreview: () => void;
};

const FestivalContext = createContext<FestivalState | null>(null);

/** The live festival with its theme loaded, or null (no festival, or outside the public site). */
export const useFestival = () => useContext(FestivalContext);

function safeStorage(kind: "local" | "session") {
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

const isFestivalId = (v: string | null): v is FestivalId => !!v && Object.hasOwn(FESTIVALS, v);

export function FestivalProvider({ festivals, children }: { festivals: PublicFestival[]; children: React.ReactNode }) {
  const [festival, setFestival] = useState<PublicFestival | null>(null);
  const [preview, setPreview] = useState(false);
  const [theme, setTheme] = useState<{ id: FestivalId; theme: FestiveTheme } | null>(null);
  const [motionOff, setMotionOff] = useState(false);
  const reducedMotion = useReducedMotion() ?? false;

  // Decide what's live (after load: the cached page is the same for everyone)
  useEffect(() => {
    const session = safeStorage("session");
    const param = new URLSearchParams(window.location.search).get("festival");
    if (param === "off") session?.removeItem(PREVIEW_KEY);
    else if (isFestivalId(param)) session?.setItem(PREVIEW_KEY, param);
    const stored = session?.getItem(PREVIEW_KEY) ?? null;
    const previewId = isFestivalId(param) ? param : isFestivalId(stored) ? stored : null;

    const chosen = previewId ? festivals.find((f) => f.id === previewId) : activeFestival(festivals, colomboToday().monthDay);
    setFestival(chosen ?? null);
    setPreview(!!previewId && !!chosen);
    setMotionOff(safeStorage("local")?.getItem(MOTION_KEY) === "off");
  }, [festivals]);

  // Load the theme's code only when it's needed
  const id = festival?.id;
  useEffect(() => {
    if (!id) return;
    let alive = true;
    THEMES[id]()
      .then((m) => alive && setTheme({ id, theme: m.theme }))
      .catch((e) => console.error("[festival] theme failed to load", e));
    return () => {
      alive = false;
    };
  }, [id]);

  const toggleMotion = useCallback(() => {
    setMotionOff((off) => {
      const next = !off;
      try {
        if (next) safeStorage("local")?.setItem(MOTION_KEY, "off");
        else safeStorage("local")?.removeItem(MOTION_KEY);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const exitPreview = useCallback(() => {
    safeStorage("session")?.removeItem(PREVIEW_KEY);
    setPreview(false);
    setFestival(activeFestival(festivals, colomboToday().monthDay));
  }, [festivals]);

  const value = useMemo<FestivalState | null>(() => {
    if (!festival || !theme || theme.id !== festival.id) return null;
    const effects = new Set(festival.effects);
    return {
      festival,
      theme: theme.theme,
      has: (e) => effects.has(e),
      motion: !motionOff && !reducedMotion,
      motionOff,
      toggleMotion,
      reducedMotion,
      preview,
      exitPreview,
    };
  }, [festival, theme, motionOff, reducedMotion, toggleMotion, preview, exitPreview]);

  return <FestivalContext.Provider value={value}>{children}</FestivalContext.Provider>;
}

/* ---------- Placement slots ---------- */

type Slot = "lights" | "footer" | "logo" | "surprise" | "stars";

/** Renders the live theme's part for this place, if the festival has it switched on. */
export function FestiveSlot({ slot }: { slot: Slot }) {
  const f = useFestival();
  const Part = f?.theme[slot];
  if (!f || !Part || !f.has(slot)) return null;
  return <Part motion={f.motion} />;
}

/** Decoration for an approval stamp (wrap the stamp in a `relative inline-block`). */
export function FestiveStampDecoration() {
  const f = useFestival();
  const stamp = f?.theme.stamp;
  if (!f || !stamp || !f.has("stamp")) return null;
  return <stamp.Decoration />;
}

/** The stamp's festive greeting line, e.g. "Season's greetings", or undefined. */
export function useFestiveStampNote() {
  const f = useFestival();
  return f?.has("stamp") ? f.theme.stamp?.note : undefined;
}

/* ---------- Greeting bar ---------- */

export function FestiveGreeting() {
  const f = useFestival();
  const [dismissed, setDismissed] = useState<string | null>(null);
  const key = f ? `gvc-greeting-${f.festival.id}-${colomboToday().year}` : null;

  useEffect(() => {
    if (key) setDismissed(safeStorage("local")?.getItem(key) === "1" ? key : null);
  }, [key]);

  const show = !!f && f.has("greeting") && !!f.festival.greeting && dismissed !== key;
  const href = f?.festival.linkHref ?? "";
  const linkClass = "ml-1.5 inline-block font-semibold whitespace-nowrap text-gold-light underline decoration-gold-light/40 underline-offset-4 hover:text-white";

  return (
    <AnimatePresence initial={true}>
      {show && f && (
        <motion.div
          key={f.festival.id}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="relative overflow-hidden bg-deep text-white"
        >
          {/* A fine gold-red-green ribbon along the bottom */}
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-[linear-gradient(90deg,transparent,#C8962E_20%,#C8423B_50%,#2E9E5B_80%,transparent)] opacity-70" />
          <div className="container-page flex min-h-10 items-center justify-center gap-2.5 py-2 pr-12 pl-4 text-center text-[13px] leading-snug md:text-sm">
            <f.theme.Icon className="hidden size-4 shrink-0 text-gold-light sm:block" />
            <p>
              {fillGreeting(f.festival.greeting)}
              {f.festival.linkLabel && href && (
                href.startsWith("/") ? (
                  <Link href={href} className={linkClass}>{f.festival.linkLabel} →</Link>
                ) : (
                  <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>{f.festival.linkLabel} →</a>
                )
              )}
            </p>
            <button
              type="button"
              aria-label="Hide this message"
              onClick={() => {
                if (!key) return;
                try {
                  safeStorage("local")?.setItem(key, "1");
                } catch {
                  /* ignore */
                }
                setDismissed(key);
              }}
              className="absolute top-1/2 right-2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Falling layer, effects button, preview chip ---------- */

export function FestiveOverlay() {
  const f = useFestival();
  if (!f) return null;
  const Falling = f.theme.falling;
  const hasMoving = (["falling", "lights", "stars"] as const).some((e) => f.has(e) && f.theme[e]);

  return (
    <>
      {Falling && f.has("falling") && f.motion && <Falling motion />}
      {(hasMoving && !f.reducedMotion) || f.preview ? (
        // Bottom left; on phones it sits above the quick-contact bar
        <div className="fixed bottom-[calc(84px+env(safe-area-inset-bottom))] left-3 z-30 flex items-center gap-2 md:bottom-6 md:left-6">
          {hasMoving && !f.reducedMotion && (
            <button
              type="button"
              onClick={f.toggleMotion}
              aria-pressed={!f.motionOff}
              aria-label={f.motionOff ? `Turn ${f.theme.motionLabel} on` : `Turn ${f.theme.motionLabel} off`}
              title={f.motionOff ? `Turn ${f.theme.motionLabel} on` : `Turn ${f.theme.motionLabel} off`}
              className={cn(
                "relative inline-flex size-11 items-center justify-center rounded-full border border-border bg-surface/90 text-primary shadow-[0_10px_24px_-14px_rgb(11_59_44/0.6)] backdrop-blur transition-colors hover:bg-mint",
                f.motionOff && "text-muted",
              )}
            >
              <f.theme.Icon className="size-5" />
              {/* A slash when off */}
              {f.motionOff && <span aria-hidden="true" className="absolute h-[2px] w-6 rotate-45 rounded-full bg-current" />}
            </button>
          )}
          {f.preview && (
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink pr-1 pl-3.5 text-[13px] font-semibold text-white shadow-lg">
              Preview: {FESTIVALS[f.festival.id].name}
              <button type="button" onClick={f.exitPreview} aria-label="End the preview" className="inline-flex size-7 items-center justify-center rounded-full hover:bg-white/15">
                <CloseIcon size={14} />
              </button>
            </span>
          )}
        </div>
      ) : null}
    </>
  );
}
