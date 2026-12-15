"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { EASE_OUT } from "@/components/motion/motion";
import { cn } from "@/lib/utils";

/*
 * Calm, premium touches (Dec 2026). Every one is decorative (aria-hidden or purely visual), slow, and still
 * for visitors who prefer reduced motion. Keyframes live in app/globals.css (guilloche-drift, aurora-*).
 */

/* ---------- 1. Passport security pattern ---------- */

/** Wavy guilloché lines like the background print of a passport page (two interfering wave families). */
function guillochePaths() {
  const W = 1200;
  const lines: string[] = [];
  const family = (count: number, base: number, gap: number, f1: number, f2: number, a1: number, a2: number, phase: number) => {
    for (let k = 0; k < count; k++) {
      let d = "";
      for (let x = -20; x <= W + 20; x += 12) {
        const y = base + (k - count / 2) * gap + a1 * Math.sin(x * f1 + k * phase) + a2 * Math.sin(x * f2 - k * phase * 0.6);
        d += `${d ? "L" : "M"}${x} ${y.toFixed(1)}`;
      }
      lines.push(d);
    }
  };
  family(26, 300, 13, 0.0062, 0.0141, 42, 16, 0.32);
  family(26, 300, 13, 0.0049, 0.0117, 38, 20, -0.27);
  return lines;
}
const GUILLOCHE = guillochePaths();

/**
 * Fine security-print lines that drift a few pixels over ~45 seconds. Place inside a `relative` container;
 * set the colour and strength with className (e.g. "text-white/[.07]").
 */
export function SecurityPattern({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <svg
        className="absolute -inset-[4%] h-[108%] w-[108%] animate-guilloche motion-reduce:animate-none"
        viewBox="0 0 1200 600"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.7"
      >
        {GUILLOCHE.map((d, i) => (
          <path key={i} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    </div>
  );
}

/* ---------- 7. Soft aurora ---------- */

/** Slow, blurred green-and-gold glow for dark bands. Place inside a `relative overflow-hidden` container. */
export function Aurora({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <span className="absolute -top-1/3 -left-1/4 h-[90%] w-[60%] animate-aurora-a rounded-full bg-[#1f8a57] opacity-40 blur-[80px] motion-reduce:animate-none" />
      <span className="absolute -right-1/4 -bottom-1/2 h-full w-[55%] animate-aurora-b rounded-full bg-[#c8962e] opacity-25 blur-[90px] motion-reduce:animate-none" />
      <span className="absolute top-1/4 left-1/3 h-[70%] w-[40%] animate-aurora-c rounded-full bg-[#5fb88a] opacity-20 blur-[70px] motion-reduce:animate-none" />
    </div>
  );
}

/* ---------- 10. Gold eyebrow line ---------- */

/** A fine gold line that draws itself beside a section label when it scrolls into view. */
export function EyebrowLine() {
  return (
    <motion.span
      aria-hidden="true"
      className="mr-3 inline-block h-px w-7 origin-left bg-gold align-middle"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 1 }}
      transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.1 }}
    />
  );
}

/* ---------- 6. Curtain photo reveal ---------- */

/**
 * Unveils a photo with a slow wipe from the bottom while it settles from a slight zoom, the first time it
 * scrolls into view. Wrap the photo's container; keep it below the fold (it starts hidden).
 */
export function CurtainReveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={cn("relative overflow-hidden", className)}>{children}</div>;
  // The in-view check must watch an unclipped wrapper: the browser treats a fully clipped element as having
  // no visible area, so watching the curtain itself would never fire. The wrapper passes "shown" down.
  return (
    <motion.div initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.3 }}>
      <motion.div
        className={cn("relative overflow-hidden", className)}
        variants={{ hidden: { clipPath: "inset(100% 0% 0% 0%)" }, shown: { clipPath: "inset(0% 0% 0% 0%)" } }}
        transition={{ duration: 1.1, ease: EASE_OUT }}
      >
        {/* absolute inset-0 (not h-full): fills the box even when its height comes from min-height or aspect-ratio */}
        <motion.div
          className="absolute inset-0"
          variants={{ hidden: { scale: 1.12 }, shown: { scale: 1 } }}
          transition={{ duration: 1.6, ease: EASE_OUT }}
        >
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- 2. Approval stamp ---------- */

/**
 * An ink stamp that presses down with a slight tilt, e.g. "RECEIVED" + a reference number.
 * Decorative: hidden from screen readers, because the message beside it already says the same thing.
 * The ink texture is an SVG filter.
 */
export function ApprovalStamp({ label, sub, note, tone = "green", className }: { label: string; sub?: string; /** Extra line, e.g. a festival greeting */ note?: string; tone?: "green" | "gold"; className?: string }) {
  const filterId = `ink-${useId().replace(/:/g, "")}`;
  const color = tone === "green" ? "text-primary" : "text-gold-text";
  return (
    <motion.span
      aria-hidden="true"
      className={cn("inline-block select-none", color, className)}
      initial={{ opacity: 0, scale: 1.7, rotate: -18 }}
      animate={{ opacity: 1, scale: 1, rotate: -8 }}
      transition={{ delay: 0.55, type: "spring", stiffness: 420, damping: 22, mass: 0.9 }}
    >
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        {/* Slightly uneven ink edges, like a real rubber stamp */}
        <filter id={filterId}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" />
        </filter>
      </svg>
      <span
        style={{ filter: `url(#${filterId})` }}
        className="flex flex-col items-center rounded-[10px] border-[2.5px] border-current px-3.5 py-1.5 text-center font-display leading-none outline outline-1 outline-offset-[3px] outline-current/60"
      >
        <span className="text-[17px] font-bold tracking-[.14em] uppercase">{label}</span>
        {sub && <span className="mt-1 font-mono text-[11px] font-semibold tracking-[.12em] uppercase opacity-85">{sub}</span>}
        {note && <span className="mt-1 border-t border-current/40 pt-1 text-[10px] font-semibold tracking-[.16em] uppercase opacity-90">{note}</span>}
      </span>
    </motion.span>
  );
}
