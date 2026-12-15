"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

/*
 * Building blocks shared by the festival themes. Loaded only when a festival is live.
 * All decorative: hidden from screen readers and never in the way of clicks (except the surprise button).
 */

/** Repeatable pseudo-random numbers (same layout on every visit, no hydration surprises). */
export const rand = (i: number, seed = 1) => {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------- Falling particles (canvas) ---------- */

type Particle = {
  x: number;
  y: number;
  /** 0.35 (far) – 1 (near): size, speed and brightness */
  z: number;
  phase: number;
  rot: number;
  spin: number;
  crystal: boolean;
  color: string;
};

const CONFETTI_COLORS = ["#C8962E", "#F2C76B", "#FFF1C9", "#2E9E5B", "#17804A", "#E9B54A"];

/** A soft snow dot or a six-armed crystal, pre-drawn once with a faint shadow so it shows on light pages too. */
function snowSprite(radius: number, crystal: boolean, dpr: number) {
  const pad = Math.ceil(radius * 1.6) + 2;
  const size = (radius + pad) * 2;
  const c = document.createElement("canvas");
  c.width = c.height = Math.ceil(size * dpr);
  const g = c.getContext("2d")!;
  g.scale(dpr, dpr);
  g.translate(size / 2, size / 2);
  g.shadowColor = "rgba(30, 64, 84, 0.6)";
  g.shadowBlur = Math.max(2.5, radius * 1.1);
  if (crystal) {
    g.strokeStyle = "#ffffff";
    g.lineWidth = Math.max(1, radius / 6);
    g.lineCap = "round";
    for (let k = 0; k < 6; k++) {
      g.save();
      g.rotate((k * Math.PI) / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -radius);
      g.moveTo(0, -radius * 0.55);
      g.lineTo(radius * 0.28, -radius * 0.8);
      g.moveTo(0, -radius * 0.55);
      g.lineTo(-radius * 0.28, -radius * 0.8);
      g.stroke();
      g.restore();
    }
  } else {
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, radius);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.6, "rgba(255,255,255,0.9)");
    grad.addColorStop(1, "rgba(235,244,250,0.6)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(0, 0, radius, 0, Math.PI * 2);
    g.fill();
  }
  return { canvas: c, size };
}

/**
 * Gentle snow or confetti over the whole page. Few particles (scaled to the screen), three depths,
 * paused while the tab is hidden. Fixed and click-through, below the header.
 */
export function FallingCanvas({ kind }: { kind: "snow" | "confetti" }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let particles: Particle[] = [];
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    // Snow sprites: dots in 6 sizes, crystals in 3
    const dots = kind === "snow" ? [1.3, 1.8, 2.3, 2.8, 3.3, 3.8].map((r) => snowSprite(r, false, dpr)) : [];
    const crystals = kind === "snow" ? [5, 6.5, 8].map((r) => snowSprite(r, true, dpr)) : [];

    const make = (anywhere: boolean): Particle => {
      const z = 0.35 + Math.random() * 0.65;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -20 - Math.random() * 40,
        z,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        crystal: kind === "snow" && z > 0.7 && Math.random() < 0.22,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]!,
      };
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const density = kind === "snow" ? 21000 : 34000;
      const target = Math.max(kind === "snow" ? 22 : 14, Math.min(kind === "snow" ? 75 : 40, Math.round((w * h) / density)));
      while (particles.length < target) particles.push(make(true));
      particles = particles.slice(0, target);
    };

    const frame = (t: number) => {
      const dt = Math.min(48, t - last) / 16.67;
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.phase += 0.012 * dt;
        p.rot += p.spin * dt;
        if (kind === "snow") {
          p.y += (0.32 + 0.85 * p.z) * dt;
          p.x += (0.12 + Math.sin(p.phase) * 0.45 * p.z) * dt;
          const sprite = p.crystal ? crystals[Math.min(2, Math.floor((p.z - 0.7) * 10))]! : dots[Math.min(5, Math.floor(p.z * 6))]!;
          ctx.globalAlpha = 0.5 + 0.5 * p.z;
          if (p.crystal) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.drawImage(sprite.canvas, -sprite.size / 2, -sprite.size / 2, sprite.size, sprite.size);
            ctx.restore();
          } else {
            ctx.drawImage(sprite.canvas, p.x - sprite.size / 2, p.y - sprite.size / 2, sprite.size, sprite.size);
          }
        } else {
          p.y += (0.45 + 0.7 * p.z) * dt;
          p.x += Math.sin(p.phase * 1.6) * 0.6 * p.z * dt;
          const pw = 4 + 4 * p.z;
          const ph = 7 + 6 * p.z;
          ctx.globalAlpha = 0.55 + 0.4 * p.z;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot * 6);
          // Flip like paper turning over as it falls
          ctx.scale(1, Math.cos(p.phase * 4));
          ctx.fillStyle = p.color;
          ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
          ctx.restore();
        }
        if (p.y > h + 24) Object.assign(p, make(false));
        if (p.x > w + 20) p.x = -20;
        if (p.x < -20) p.x = w + 20;
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [kind]);

  return (
    <motion.canvas
      ref={ref}
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 2 }}
      className="pointer-events-none fixed inset-0 z-35 size-full"
    />
  );
}

/* ---------- String of lights (under the header) ---------- */

const BULB_W = 52;

/** Twinkling bulbs on a gently drooping wire, hanging just below the header. */
export function LightString({ motion: moving, colors }: { motion: boolean; colors: string[] }) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3 }}
      className="pointer-events-none absolute inset-x-0 top-full flex h-6 overflow-hidden"
    >
      {Array.from({ length: 60 }, (_, i) => {
        const color = colors[i % colors.length]!;
        return (
          <svg key={i} width={BULB_W} height="24" viewBox={`0 0 ${BULB_W} 24`} className="shrink-0 overflow-visible">
            <path d={`M0 1.5 Q${BULB_W / 2} 10 ${BULB_W} 1.5`} fill="none" stroke="#1F4D3A" strokeWidth="1.2" />
            <rect x={BULB_W / 2 - 2.5} y="5" width="5" height="4" rx="1" fill="#2C4A3D" />
            <g
              className={cn(moving && "animate-twinkle")}
              style={{
                color,
                filter: `drop-shadow(0 0 4px ${color}) drop-shadow(0 0 1px ${color})`,
                animationDelay: `${(rand(i, 3) * -4).toFixed(2)}s`,
                animationDuration: `${(2.4 + rand(i, 7) * 2.6).toFixed(2)}s`,
              }}
            >
              <ellipse cx={BULB_W / 2} cy="14.5" rx="4" ry="5.6" fill="currentColor" />
              <ellipse cx={BULB_W / 2 - 1.3} cy="12.6" rx="1.2" ry="1.9" fill="#fff" opacity="0.65" />
            </g>
          </svg>
        );
      })}
    </motion.div>
  );
}

/* ---------- Twinkling stars (home page, dark top section) ---------- */

const SPARKLE = "M12 0C12.6 7 17 11.4 24 12C17 12.6 12.6 17 12 24C11.4 17 7 12.6 0 12C7 11.4 11.4 7 12 0Z";

const STARS = Array.from({ length: 20 }, (_, i) => ({
  // Mostly over the dark left side (desktop) and the top of the photo (phones)
  x: 3 + rand(i, 11) * 52,
  y: 5 + rand(i, 13) * 80,
  size: 6 + rand(i, 17) * 9,
  delay: rand(i, 19) * -5,
  duration: 3 + rand(i, 23) * 3,
  gold: rand(i, 29) > 0.45,
}));

export function TwinkleStars({ motion: moving }: { motion: boolean }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {STARS.map((s, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={cn("absolute", moving ? "animate-sparkle" : "opacity-60", s.gold ? "text-gold-light" : "text-white")}
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            animationDelay: `${s.delay.toFixed(2)}s`,
            animationDuration: `${s.duration.toFixed(2)}s`,
            filter: "drop-shadow(0 0 4px currentColor)",
          }}
        >
          <path d={SPARKLE} fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}

export function SparkleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d={SPARKLE} fill="currentColor" transform="translate(3 3) scale(.75)" />
      <path d={SPARKLE} fill="currentColor" transform="translate(16 1) scale(.3)" opacity=".8" />
    </svg>
  );
}

/* ---------- Burst (the surprise button) ---------- */

type Piece = { id: number; x: number; y: number; size: number; rot: number; delay: number; color: string; shape: "flake" | "dot" | "spark" };
type Burst = { id: number; pieces: Piece[] };

let burstSeq = 0;

function makeBurst(kind: "snow" | "firework"): Burst {
  const n = kind === "snow" ? 26 : 36;
  const pieces: Piece[] = Array.from({ length: n }, (_, i) => {
    const angle = (i / n) * Math.PI * 2 + Math.random() * 0.3;
    const dist = (kind === "snow" ? 60 : 80) + Math.random() * (kind === "snow" ? 90 : 70);
    const palette = kind === "snow" ? ["#FFFFFF", "#FFFFFF", "#F2C76B", "#DDEFF8"] : ["#F2C76B", "#FFF1C9", "#E9B54A", "#FFFFFF", "#7FD3A0"];
    return {
      id: i,
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      size: kind === "snow" ? 6 + Math.random() * 10 : 3 + Math.random() * 4,
      rot: (Math.random() - 0.5) * 360,
      delay: Math.random() * 0.08,
      color: palette[i % palette.length]!,
      shape: kind === "snow" ? (i % 3 === 0 ? "dot" : "flake") : i % 4 === 0 ? "dot" : "spark",
    };
  });
  return { id: ++burstSeq, pieces };
}

function PieceShape({ p }: { p: Piece }) {
  if (p.shape === "dot") return <span className="block rounded-full" style={{ width: p.size * 0.6, height: p.size * 0.6, background: p.color, boxShadow: `0 0 6px ${p.color}` }} />;
  if (p.shape === "spark")
    return <span className="block rounded-full" style={{ width: 2, height: p.size * 2.4, background: `linear-gradient(${p.color}, transparent)`, boxShadow: `0 0 6px ${p.color}` }} />;
  return (
    <svg viewBox="-12 -12 24 24" width={p.size} height={p.size} style={{ color: p.color, filter: "drop-shadow(0 0 3px rgba(255,255,255,.6))" }}>
      <SnowflakeArms />
    </svg>
  );
}

export function SnowflakeArms() {
  return (
    <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none">
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 -10V10M0 -6l-3 -3M0 -6l3 -3M0 6l-3 3M0 6l3 3" />
        </g>
      ))}
    </g>
  );
}

/**
 * A small clickable charm in the home page's top section that bursts into snowflakes or firework sparks.
 * `autoFire`: one burst shortly after the page loads (once per browser tab).
 */
export function BurstButton({
  kind,
  label,
  icon,
  motion: moving,
  autoFire = false,
  className,
}: {
  kind: "snow" | "firework";
  label: string;
  icon: React.ReactNode;
  motion: boolean;
  autoFire?: boolean;
  className?: string;
}) {
  const [bursts, setBursts] = useState<Burst[]>([]);

  const fire = useCallback(() => {
    const b = makeBurst(kind);
    setBursts((list) => [...list.slice(-2), b]);
    setTimeout(() => setBursts((list) => list.filter((x) => x.id !== b.id)), 2000);
  }, [kind]);

  useEffect(() => {
    if (!autoFire || !moving) return;
    try {
      if (sessionStorage.getItem("gvc-festive-autofire") === "1") return;
      sessionStorage.setItem("gvc-festive-autofire", "1");
    } catch {
      /* fire anyway */
    }
    const t = setTimeout(fire, 1400);
    return () => clearTimeout(t);
  }, [autoFire, moving, fire]);

  return (
    <div className={cn("absolute z-[1]", className)}>
      <motion.button
        type="button"
        onClick={fire}
        aria-label={label}
        title={label}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1, duration: 0.6 }}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.9 }}
        className="relative inline-flex size-11 items-center justify-center rounded-full bg-deep/35 text-white/85 ring-1 ring-white/15 backdrop-blur-sm hover:text-white"
      >
        <span className={cn("inline-flex", moving && "animate-[spin_14s_linear_infinite]")}>{icon}</span>
      </motion.button>
      <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2">
        <AnimatePresence>
          {bursts.map((b) =>
            b.pieces.map((p) => (
              <motion.span
                key={`${b.id}-${p.id}`}
                className="absolute -translate-1/2"
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
                animate={
                  moving
                    ? { x: p.x, y: [0, p.y, p.y + (kind === "snow" ? 40 : 60)], opacity: [1, 1, 0], scale: 1, rotate: kind === "firework" ? Math.atan2(p.y, p.x) * (180 / Math.PI) + 90 : p.rot }
                    : { x: p.x * 0.5, y: p.y * 0.5, opacity: [1, 0], scale: 1 }
                }
                transition={
                  moving
                    ? {
                        duration: kind === "snow" ? 1.6 : 1.3,
                        delay: p.delay,
                        ease: [0.16, 1, 0.3, 1],
                        // Out fast, then drift down (snow) or fall (sparks) while fading
                        y: { duration: kind === "snow" ? 1.6 : 1.3, delay: p.delay, times: [0, 0.45, 1], ease: ["easeOut", "easeIn"] },
                        opacity: { duration: kind === "snow" ? 1.6 : 1.3, delay: p.delay, times: [0, 0.6, 1] },
                      }
                    : { duration: 0.9, delay: p.delay }
                }
                style={{ left: 0, top: 0 }}
              >
                <PieceShape p={p} />
              </motion.span>
            )),
          )}
        </AnimatePresence>
      </span>
    </div>
  );
}
