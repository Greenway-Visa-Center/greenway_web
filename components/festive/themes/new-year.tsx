"use client";

import { motion } from "motion/react";
import { BurstButton, FallingCanvas, LightString, SparkleIcon, TwinkleStars } from "@/components/festive/parts";
import type { FestiveTheme } from "@/components/festive/types";

/* New Year (Admin → Festival themes). Loaded only while New Year is live. */

/** A small gold starburst for the "Received" stamp. */
function GoldStar() {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 40 40"
      initial={{ opacity: 0, scale: 0.3, rotate: -90 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ delay: 1, type: "spring", stiffness: 260, damping: 14 }}
      className="pointer-events-none absolute -top-4 -right-5 w-[38px] text-gold drop-shadow-[0_0_6px_rgb(242_199_107/0.7)]"
    >
      <path d="M20 2C21 13 27 19 38 20C27 21 21 27 20 38C19 27 13 21 2 20C13 19 19 13 20 2Z" fill="currentColor" />
      <path d="M33 4C33.4 7.5 35 9 38 9.5C35 10 33.4 11.5 33 15C32.6 11.5 31 10 28 9.5C31 9 32.6 7.5 33 4Z" fill="#F2C76B" />
    </motion.svg>
  );
}

export const theme: FestiveTheme = {
  Icon: SparkleIcon,
  motionLabel: "confetti and twinkling",
  falling: () => <FallingCanvas kind="confetti" />,
  lights: ({ motion: moving }) => <LightString motion={moving} colors={["#F2C76B", "#FFF1C9", "#E9B54A", "#FFFFFF"]} />,
  stars: TwinkleStars,
  surprise: ({ motion: moving }) => (
    <BurstButton
      kind="firework"
      label="Light a firework"
      motion={moving}
      autoFire
      icon={<SparkleIcon className="size-6 text-gold-light drop-shadow-[0_0_6px_rgb(242_199_107/0.8)]" />}
      className="top-4 right-4 md:top-[9%] md:right-[5%]"
    />
  ),
  stamp: { Decoration: GoldStar, note: "Happy New Year" },
};
