"use client";

import { useId } from "react";
import { motion } from "motion/react";
import { BurstButton, FallingCanvas, LightString, rand, SnowflakeArms, TwinkleStars } from "@/components/festive/parts";
import type { FestiveTheme } from "@/components/festive/types";

/* Christmas (Admin → Festival themes). Loaded only while Christmas is live. */

function SnowflakeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="-12 -12 24 24" aria-hidden="true" className={className}>
      <SnowflakeArms />
    </svg>
  );
}

/* ---------- Santa hat on the logo ---------- */

function SantaHat() {
  const id = useId().replace(/:/g, "");
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 64 56"
      initial={{ opacity: 0, y: -14, rotate: -40 }}
      animate={{ opacity: 1, y: 0, rotate: -18 }}
      transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 14 }}
      className="pointer-events-none absolute -top-[9px] -left-[9px] z-[1] w-[31px] drop-shadow-[0_2px_2px_rgb(0_0_0/0.25)] md:-top-[10px] md:w-[34px]"
    >
      <defs>
        <linearGradient id={`${id}-red`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E5483D" />
          <stop offset="1" stopColor="#A61F1B" />
        </linearGradient>
        <linearGradient id={`${id}-fur`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E6E9EC" />
        </linearGradient>
      </defs>
      {/* Hat body, its tip flopping over to the right */}
      <path d="M9 44C12 27 23 10 41 7C52 5 60 12 58 23C55 19 51 17 47 19C43 23 45 34 50 44Z" fill={`url(#${id}-red)`} />
      <path d="M22 26C27 17 34 11 42 9" stroke="#fff" strokeOpacity=".25" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* Pom-pom */}
      <circle cx="57" cy="25" r="6.5" fill={`url(#${id}-fur)`} />
      {/* Fur brim */}
      <rect x="3" y="40" width="54" height="13" rx="6.5" fill={`url(#${id}-fur)`} />
    </motion.svg>
  );
}

/* ---------- Snowy footer with a pine branch ---------- */

/** Snow resting on the footer's top edge, with soft drips. Built once. */
const SNOW_EDGE = (() => {
  let d = "M0 0H1200V6";
  for (let x = 1200, i = 0; x > 0; i++) {
    const step = 26 + rand(i, 41) * 34;
    const nx = Math.max(0, x - step);
    const depth = 8 + rand(i, 43) * 11;
    d += `C${(x - step * 0.2).toFixed(1)} ${depth.toFixed(1)} ${(nx + step * 0.2).toFixed(1)} ${depth.toFixed(1)} ${nx.toFixed(1)} ${(4 + rand(i, 47) * 4).toFixed(1)}`;
    x = nx;
  }
  return d + "Z";
})();

/** Needles along a curved twig: short strokes on both sides, in three greens. */
const NEEDLES = (() => {
  const out: { d: string; c: string }[] = [];
  const greens = ["#2C7A4E", "#3E9B63", "#5DB47E"];
  // The twig: from the right edge (240, 8) curving left and down to (40, 52)
  const P0 = [240, 8], P1 = [150, 6], P2 = [40, 52];
  for (let i = 0; i <= 46; i++) {
    const t = i / 46;
    const x = (1 - t) ** 2 * P0[0]! + 2 * (1 - t) * t * P1[0]! + t * t * P2[0]!;
    const y = (1 - t) ** 2 * P0[1]! + 2 * (1 - t) * t * P1[1]! + t * t * P2[1]!;
    const tx = 2 * (1 - t) * (P1[0]! - P0[0]!) + 2 * t * (P2[0]! - P1[0]!);
    const ty = 2 * (1 - t) * (P1[1]! - P0[1]!) + 2 * t * (P2[1]! - P1[1]!);
    const along = Math.atan2(ty, tx);
    const len = (16 + rand(i, 51) * 8) * (1 - t * 0.35);
    for (const side of [-1, 1]) {
      const a = along + side * (0.85 + rand(i * side, 53) * 0.25);
      out.push({
        d: `M${x.toFixed(1)} ${y.toFixed(1)}L${(x + Math.cos(a) * len).toFixed(1)} ${(y + Math.sin(a) * len).toFixed(1)}`,
        c: greens[(i + (side > 0 ? 1 : 0)) % 3]!,
      });
    }
  }
  return out;
})();

function Bauble({ x, y, r, color, stringTo, motion: moving, delay }: { x: number; y: number; r: number; color: string; stringTo: number; motion: boolean; delay: number }) {
  return (
    // Sways gently from the point where its string meets the branch
    <g
      className={moving ? "animate-sway" : undefined}
      style={{ transformBox: "view-box", transformOrigin: `${x}px ${stringTo}px`, animationDelay: `${-delay}s` }}
    >
      <path d={`M${x} ${stringTo}V${y - r}`} stroke="#E9B54A" strokeWidth="1" />
      <rect x={x - 3} y={y - r - 3} width="6" height="4" rx="1" fill="#C8962E" />
      <circle cx={x} cy={y} r={r} fill={color} />
      <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.3} fill="#fff" opacity=".5" />
    </g>
  );
}

function SnowyFooter({ motion: moving }: { motion: boolean }) {
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 1200 20" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 h-4 w-full md:h-5">
        <path d={SNOW_EDGE} transform="translate(0 2)" fill="#000" opacity=".18" />
        <path d={SNOW_EDGE} fill="#F7FBFD" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 250 110" className="pointer-events-none absolute top-0 right-0 w-[170px] md:w-[230px]">
        <path d="M250 8Q150 6 40 52" stroke="#5B3A24" strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <g strokeWidth="2.1" strokeLinecap="round">
          {NEEDLES.map((n, i) => (
            <path key={i} d={n.d} stroke={n.c} />
          ))}
        </g>
        {/* Snow on top of the branch */}
        <path d="M232 2C214 8 190 4 172 9C156 13 140 9 126 16C116 21 104 19 96 25C110 22 124 24 136 18C152 12 168 16 186 11C204 7 222 10 238 4Z" fill="#F7FBFD" opacity=".95" />
        <Bauble x={150} y={58} r={9} color="#C8423B" stringTo={14} motion={moving} delay={0} />
        <Bauble x={96} y={66} r={7.5} color="#E9B54A" stringTo={30} motion={moving} delay={1.2} />
        <Bauble x={198} y={40} r={6.5} color="#F2F6F8" stringTo={10} motion={moving} delay={2.1} />
      </svg>
      {/* Room for the decorations above the footer's first row */}
      <div aria-hidden="true" className="h-6 md:h-8" />
    </>
  );
}

/* ---------- Holly sprig on the "Received" stamp ---------- */

function HollySprig() {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 48 40"
      initial={{ opacity: 0, scale: 0.4, rotate: -30 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ delay: 1, type: "spring", stiffness: 300, damping: 16 }}
      className="pointer-events-none absolute -top-4 -right-6 w-[46px]"
    >
      <path d="M24 22C17 13 7 14 2 8C3 15 1 21 6 26C10 23 15 26 18 30C19 26 22 25 24 22Z" fill="#1F7A47" />
      <path d="M24 22C31 12 41 12 46 6C45 14 47 20 42 25C38 22 33 25 30 30C29 26 26 25 24 22Z" fill="#2E9E5B" />
      <path d="M24 22C20 16 12 15 7 11M24 22C29 15 37 14 42 9" stroke="#145C34" strokeWidth=".9" fill="none" />
      <circle cx="20" cy="26" r="4" fill="#C8423B" />
      <circle cx="27" cy="27" r="4" fill="#D8524A" />
      <circle cx="23.5" cy="32" r="4" fill="#B5322C" />
      <circle cx="19" cy="24.8" r="1.1" fill="#fff" opacity=".7" />
      <circle cx="26" cy="25.8" r="1.1" fill="#fff" opacity=".7" />
    </motion.svg>
  );
}

/* ---------- The theme ---------- */

export const theme: FestiveTheme = {
  Icon: SnowflakeIcon,
  motionLabel: "snow and twinkling",
  falling: () => <FallingCanvas kind="snow" />,
  lights: ({ motion: moving }) => <LightString motion={moving} colors={["#F2C76B", "#D8463D", "#3FB06A", "#FFF1C9"]} />,
  footer: SnowyFooter,
  logo: SantaHat,
  stars: TwinkleStars,
  surprise: ({ motion: moving }) => (
    <BurstButton
      kind="snow"
      label="Make it snow"
      motion={moving}
      icon={<SnowflakeIcon className="size-[22px] drop-shadow-[0_0_6px_rgb(255_255_255/0.6)]" />}
      className="top-4 right-4 md:top-[9%] md:right-[5%]"
    />
  ),
  stamp: { Decoration: HollySprig, note: "Season's greetings" },
};
