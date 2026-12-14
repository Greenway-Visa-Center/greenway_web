"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { EASE_OUT } from "@/components/motion/motion";
import { cn } from "@/lib/utils";

/*
 * Small "advanced" effects (Dec 2026): counting numbers, word-by-word headlines and a drawn tick.
 * Each one shows its final state to search engines, screen readers, visitors without JavaScript and
 * visitors who prefer reduced motion; only the visual animation is added on top.
 */

// useLayoutEffect warns during server rendering; this runs it only in the browser
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * A number that counts up from 0 when it scrolls into view, e.g. <CountUp to={40} suffix="+" />.
 * The page is sent with the final number. If the number is already on screen when the page loads,
 * it simply stays there (no flash back to 0); if it's further down, it counts up when reached.
 */
export function CountUp({ to, prefix = "", suffix = "", duration = 1.6, className }: { to: number; prefix?: string; suffix?: string; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [value, setValue] = useState(to);
  const [armed, setArmed] = useState(false);

  // Before the browser paints: if the number is below the fold, reset it to 0 so it can count up later
  useIsoLayoutEffect(() => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    if (r.top > window.innerHeight || r.bottom < 0) {
      setValue(0);
      setArmed(true);
    }
  }, [reduced]);

  useEffect(() => {
    if (!armed || !inView) return;
    const controls = animate(0, to, { duration, ease: EASE_OUT, onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [armed, inView, to, duration]);

  const text = `${prefix}${new Intl.NumberFormat("en-GB").format(to)}${suffix}`;
  return (
    <span ref={ref} className={className}>
      {/* Screen readers get the final number once, not every step of the count */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="tabular-nums">
        {prefix}
        {new Intl.NumberFormat("en-GB").format(value)}
        {suffix}
      </span>
    </span>
  );
}

/**
 * A fact-card value: plain counts like "40+" or "16" count up; anything else ("Free", "No. 788") is shown
 * as it is. Years (1900–2100, e.g. "1986") are left alone too: counting up to a year looks odd.
 */
export function FactValue({ value }: { value: string }) {
  const m = /^(\d{1,4})(\+?)$/.exec(value.trim());
  const n = m ? Number(m[1]) : NaN;
  if (!m || (n >= 1900 && n <= 2100)) return <>{value}</>;
  return <CountUp to={n} suffix={m[2]} />;
}

/**
 * A headline whose words rise into view one after another, each from behind its own mask.
 * Use inside an <h1>/<h2>: the words stay real text, so search engines and screen readers read it normally.
 */
export function WordReveal({ text, delay = 0.15, stagger = 0.07 }: { text: string; delay?: number; stagger?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((word, i) => (
        <span key={i}>
          {/* The mask: overflow hidden, with a little room below for letters like "y" and "g" */}
          <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
            <motion.span
              className="inline-block"
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ delay: delay + i * stagger, duration: 0.85, ease: EASE_OUT }}
            >
              {word}
            </motion.span>
          </span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </>
  );
}

/**
 * The success mark for finished forms: the tile pops in and the tick draws itself.
 * Replaces a static check icon; same size and colours.
 */
export function SuccessCheck({ className }: { className?: string }) {
  return (
    <motion.span
      className={cn("inline-flex size-16 items-center justify-center rounded-[20px] bg-mint text-primary", className)}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 18 }}
    >
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <motion.path
          d="M5 12.5l4.5 4.5L19 7.5"
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.2, duration: 0.55, ease: EASE_OUT }}
        />
      </svg>
    </motion.span>
  );
}
