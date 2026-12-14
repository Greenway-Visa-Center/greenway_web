"use client";

import { MotionConfig, motion, type Variants } from "motion/react";
import { cn } from "@/lib/utils";

/*
 * Shared animation primitives (Motion, formerly Framer Motion).
 * Server components can render these and pass server-rendered children.
 * All motion is disabled automatically for visitors who prefer reduced motion.
 */

export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/** Respect the OS "reduce motion" setting for every animation on the site. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

const tags = {
  div: motion.div,
  section: motion.section,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  header: motion.header,
  span: motion.span,
} as const;
type Tag = keyof typeof tags;

type RevealProps = {
  children: React.ReactNode;
  as?: Tag;
  className?: string;
  delay?: number;
  /** Starting offset in px (positive = from below / from the right) */
  y?: number;
  x?: number;
  scale?: number;
  duration?: number;
  /** Animate on mount instead of when scrolled into view */
  immediate?: boolean;
  id?: string;
};

/** Fade + slide in when the element scrolls into view (once). */
export function Reveal({ children, as = "div", className, delay = 0, y = 24, x = 0, scale = 1, duration = 0.7, immediate = false, id }: RevealProps) {
  const Comp = tags[as];
  const from = { opacity: 0, y, x, scale };
  const to = { opacity: 1, y: 0, x: 0, scale: 1, transition: { duration, delay, ease: EASE_OUT } };
  return (
    <Comp
      id={id}
      className={className}
      initial={from}
      {...(immediate ? { animate: to } : { whileInView: to, viewport: { once: true, amount: 0.2 } })}
    >
      {children}
    </Comp>
  );
}

const containerVariants = (stagger: number, delay: number): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
};

/** Container whose <StaggerItem> children animate in one after another. */
export function Stagger({
  children,
  as = "div",
  className,
  stagger = 0.08,
  delay = 0,
  immediate = false,
}: {
  children: React.ReactNode;
  as?: Tag;
  className?: string;
  stagger?: number;
  delay?: number;
  immediate?: boolean;
}) {
  const Comp = tags[as];
  return (
    <Comp
      className={className}
      variants={containerVariants(stagger, delay)}
      initial="hidden"
      {...(immediate ? { animate: "show" } : { whileInView: "show", viewport: { once: true, amount: 0.15 } })}
    >
      {children}
    </Comp>
  );
}

/**
 * One item inside <Stagger>. Use it as a wrapper around cards that have their own CSS
 * hover transforms, so the two transforms don't fight.
 */
export function StaggerItem({ children, as = "div", className, id }: { children: React.ReactNode; as?: Tag; className?: string; id?: string }) {
  const Comp = tags[as];
  return (
    <Comp id={id} className={className} variants={itemVariants}>
      {children}
    </Comp>
  );
}

/** Slow "settle" zoom for hero photos. */
export function KenBurns({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={cn("absolute inset-0", className)}
      initial={{ scale: 1.08 }}
      animate={{ scale: 1 }}
      transition={{ duration: 1.8, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  );
}

// The reading-progress line is now part of the header (components/site/header.tsx), on every page.
