"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

/*
 * "How it works" with a journey line that follows the reader's scrolling: a solid gold line fills the
 * dashed connectors between the steps, and each step's number lights up as the line reaches it.
 * Scrolling back up reverses it. Phones: a vertical line down the left; tablets and up: across.
 * Reduced motion (or no JavaScript): every step is shown complete.
 */

type Step = { title: string; desc: string };

export function JourneySteps({ steps }: { steps: readonly Step[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduced = useReducedMotion();
  // 0 when the list's top reaches 85% of the screen height, 1 when its bottom reaches 55%
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });

  return (
    <ol ref={ref} className="grid grid-cols-1 md:grid-cols-3 md:gap-4 desk:grid-cols-5">
      {steps.map((s, i) => (
        <JourneyStep key={s.title} step={s} index={i} count={steps.length} progress={scrollYProgress} reduced={!!reduced} />
      ))}
    </ol>
  );
}

function JourneyStep({ step, index, count, progress, reduced }: { step: Step; index: number; count: number; progress: MotionValue<number>; reduced: boolean }) {
  const last = index === count - 1;
  // Where this step sits on the 0–1 journey, and how full its connector (to the next step) is
  const at = index / (count - 1);
  const segment = 1 / (count - 1);
  const fill = useTransform(progress, [at, at + segment], [0, 1], { clamp: true });
  const lit = useTransform(progress, [at - segment * 0.35, at], [0.35, 1], { clamp: true });
  const pop = useTransform(progress, [at - segment * 0.35, at], [0.9, 1], { clamp: true });

  return (
    <li className="flex gap-3.5 md:flex-col md:gap-3 md:pt-1">
      <div className="flex flex-col items-center md:flex-row md:gap-2.5">
        <motion.span
          style={reduced ? undefined : { opacity: lit, scale: pop }}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-deep font-display font-bold text-gold-light md:size-11"
        >
          {index + 1}
        </motion.span>
        {/* The dashed track, with the solid line growing over it */}
        <span
          aria-hidden="true"
          className={cn(
            "relative min-h-6 w-0.5 flex-1 bg-[repeating-linear-gradient(180deg,#C8962E_0_6px,transparent_6px_12px)] md:h-0.5 md:min-h-0 md:w-auto md:bg-[repeating-linear-gradient(90deg,#C8962E_0_6px,transparent_6px_12px)]",
            last && "md:invisible",
          )}
        >
          {!last && (
            <motion.span
              style={reduced ? undefined : ({ "--fill": fill } as unknown as React.CSSProperties)}
              className="absolute inset-0 origin-top scale-y-[var(--fill,1)] rounded-full bg-gold md:origin-left md:scale-x-[var(--fill,1)] md:scale-y-100"
            />
          )}
        </span>
      </div>
      <div className="pt-1.5 pb-[22px] md:p-0">
        <h3 className="mb-1 font-display text-lg font-semibold text-heading md:mb-3 md:text-[19px]">{step.title}</h3>
        <p className="text-[15px] leading-normal text-muted">{step.desc}</p>
      </div>
    </li>
  );
}
