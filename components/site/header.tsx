"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { EASE_OUT } from "@/components/motion/motion";
import { Brand, BrandMark } from "@/components/site/brand";
import { FestiveSlot } from "@/components/festive/festival-provider";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDownIcon, CloseIcon, MenuIcon } from "@/components/icons";
import { mainNav, serviceGroups, studyDestinations, touristDestinations } from "@/lib/site";
import { useContact } from "@/components/site/site-data";
import { cn } from "@/lib/utils";

type Mega = "services" | "destinations";

// Language switching (EN / සිංහල / தமிழ்) is planned — see docs/LANGUAGE-IMPLEMENTATION.md.

/** `ieltsLabel`: live batch status for the IELTS menu item (from the site layout); omitted, the neutral default shows. */
export function Header({ ieltsLabel }: { ieltsLabel?: string } = {}) {
  const pathname = usePathname();
  const [mega, setMega] = useState<Mega | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const megaBtnRefs = useRef<Record<Mega, HTMLButtonElement | null>>({ services: null, destinations: null });
  // Refined header once the page is scrolled, with a fine reading-progress line (springy, like the old blog bar)
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  const closeMega = useCallback((returnFocus = false) => {
    setMega((current) => {
      if (returnFocus && current) megaBtnRefs.current[current]?.focus();
      return null;
    });
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMega(null);
    setSheetOpen(false);
  }, [pathname]);

  // Esc closes mega menu; click outside closes it
  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMega(true);
    const onClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) closeMega();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [mega, closeMega]);

  const hoverOpen = (m: Mega) => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setMega(m);
  };
  const hoverClose = () => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    hoverTimer.current = setTimeout(() => setMega(null), 180);
  };

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          "sticky top-0 z-40 border-b transition-[background-color,box-shadow,border-color] duration-300",
          scrolled
            ? "border-transparent bg-background/80 shadow-[0_10px_30px_-20px_rgb(11_59_44/0.45)] backdrop-blur-xl"
            : "border-border bg-background/92 backdrop-blur-md",
        )}
      >
        {/* Once scrolled: a little tighter (desktop), and a fine gold line along the bottom shows reading progress */}
        <div className={cn("container-page flex items-center gap-2.5 py-2.5 transition-[padding] duration-300 md:gap-6", scrolled ? "md:py-2" : "md:py-3.5")}>
          {/* relative: a festival theme can put something on the logo mark (Admin → Festival themes) */}
          <div className="relative">
            <Brand />
            <FestiveSlot slot="logo" />
          </div>
          <nav aria-label="Main" className="ml-2 hidden gap-1 xl:ml-4 text-[15px] font-medium desk:flex">
            {mainNav.map((item) =>
              "mega" in item ? (
                <div key={item.label} onMouseEnter={() => hoverOpen(item.mega)} onMouseLeave={hoverClose}>
                  <button
                    ref={(el) => {
                      megaBtnRefs.current[item.mega] = el;
                    }}
                    type="button"
                    aria-expanded={mega === item.mega}
                    aria-controls={`mega-${item.mega}`}
                    onClick={() => setMega((m) => (m === item.mega ? null : item.mega))}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-[10px] px-2.5 py-3 text-foreground xl:px-3",
                      mega === item.mega && "bg-mint font-semibold text-heading",
                    )}
                  >
                    {item.label}
                    <ChevronDownIcon size={14} className={cn("transition-transform", mega === item.mega && "rotate-180")} />
                  </button>
                </div>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={isActive(item.href) && !item.href.includes("#") ? "page" : undefined}
                  className="px-2.5 py-3 text-foreground no-underline xl:px-3 hover:text-heading aria-[current=page]:font-semibold aria-[current=page]:text-heading aria-[current=page]:shadow-[inset_0_-2px_0_var(--color-gold)]"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="ml-auto flex items-center gap-2 md:gap-3">
            <Link href="/#book" className={cn(buttonVariants({ variant: "primary", size: "md" }), "hidden md:inline-flex")}>
              Book Free Consultation
            </Link>
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={sheetOpen}
              aria-controls="mobile-menu"
              onClick={() => setSheetOpen(true)}
              className="inline-flex size-11 items-center justify-center rounded-md bg-deep text-white md:size-12 md:border md:border-border-chip md:bg-surface md:text-heading desk:hidden"
            >
              <MenuIcon size={22} />
            </button>
          </div>
        </div>

        {/* Festival lights hang below the header (before the menus, so open menus cover them) */}
        <FestiveSlot slot="lights" />
        <AnimatePresence>
          {mega && (
            <motion.div
              key="mega"
              id={`mega-${mega}`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              className="absolute inset-x-0 top-full hidden px-6 desk:block"
              onMouseEnter={() => hoverOpen(mega)}
              onMouseLeave={hoverClose}
            >
              <div className="mx-auto mt-2 max-w-[1280px] rounded-xl border border-border bg-background shadow-[0_30px_60px_-30px_rgb(11_59_44/0.35)]">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={mega} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                    {mega === "services" ? <ServicesMega ieltsLabel={ieltsLabel} /> : <DestinationsMega />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div
          aria-hidden="true"
          style={{ scaleX: progress }}
          className={cn(
            "pointer-events-none absolute inset-x-0 -bottom-px h-[2px] origin-left bg-[linear-gradient(90deg,#C8962E,#F2C76B)] transition-opacity duration-300",
            scrolled ? "opacity-100" : "opacity-0",
          )}
        />
      </header>

      <AnimatePresence>
        {sheetOpen && <MobileSheet key="sheet" onClose={() => setSheetOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

function ServicesMega({ ieltsLabel }: { ieltsLabel?: string }) {
  return (
    <div className="grid grid-cols-[repeat(3,minmax(0,1fr))_300px] gap-7 p-7">
      {serviceGroups.map((group) => (
        <div key={group.title}>
          <h2 className="mb-3 text-[13px] font-semibold tracking-[.08em] uppercase">
            <Link href={group.href} className="text-primary no-underline hover:text-heading">{group.title}</Link>
          </h2>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((it) => (
              <li key={it.title}>
                <Link
                  href={it.href}
                  className="flex flex-col rounded-md px-3 py-2.5 text-heading no-underline hover:bg-mint hover:text-heading"
                >
                  <strong className="text-[15px]">{it.title}</strong>
                  <span className="text-[13px] text-muted">{it.href === "/services/ielts-preparation" && ieltsLabel ? ieltsLabel : it.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Link href="/eligibility" className="flex flex-col gap-2.5 rounded-[18px] bg-deep p-5 text-white no-underline hover:text-white">
        <Badge variant="gold" className="self-start">Free tool</Badge>
        <strong className="font-display text-[22px] leading-tight">Not sure which visa fits you?</strong>
        <span className="text-sm text-on-deep-muted">Answer a few quick questions and see your options.</span>
        <span className="mt-auto font-semibold text-gold-light">Check eligibility →</span>
      </Link>
      <Link href="/services" className="col-span-3 -mt-3 inline-flex items-center gap-2 justify-self-start px-3 text-sm font-semibold">
        View all services →
      </Link>
    </div>
  );
}

function DestinationsMega() {
  const groups = [
    { title: "Study destinations", href: "/destinations#study", items: studyDestinations },
    { title: "Tourist visa destinations", href: "/destinations#travel", items: touristDestinations },
  ];
  return (
    <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,4fr)] gap-8 px-7 py-6">
      {groups.map((g) => (
        <div key={g.title}>
          <h2 className="mb-3 text-[13px] font-semibold tracking-[.08em] uppercase">
            <Link href={g.href} className="text-primary no-underline hover:text-heading">{g.title}</Link>
          </h2>
          <ul className={cn("grid gap-1", g.items.length > 8 ? "grid-cols-3" : "grid-cols-2")}>
            {g.items.map((d) => (
              <li key={d.slug}>
                <Link
                  href={`/destinations/${d.slug}`}
                  className="flex min-h-12 items-center gap-3 rounded-md px-2.5 py-2 text-heading no-underline hover:bg-mint hover:text-heading"
                >
                  <FlagChip code={d.code} />
                  <strong className="text-[15px]">{d.name}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Link href="/destinations" className="col-span-2 -mt-2 inline-flex items-center gap-2 justify-self-start px-2.5 text-sm font-semibold">
        View all destinations →
      </Link>
    </div>
  );
}

/** Flag file in public/images/flags (ISO 3166 codes, lowercase). Our "UK" is "gb" there. */
const flagFile = (code: string) => (code === "UK" ? "gb" : code.toLowerCase());

/**
 * A destination's flag. Decorative (the country name is always next to it), so screen readers skip it.
 * The flags are 40×30 PNGs: a plain <img> is enough, so they don't go through the image optimiser.
 */
export function FlagChip({ code, large = false }: { code: string; large?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/flags/${flagFile(code)}.png`}
      alt=""
      width={40}
      height={30}
      loading="lazy"
      decoding="async"
      className={cn(
        // the ring keeps mostly-white flags (Japan, Austria…) visible on white cards
        "shrink-0 object-cover shadow-[0_0_0_1px_rgb(0_0_0/0.12)]",
        large ? "h-[30px] w-10 rounded-[6px]" : "h-[24px] w-8 rounded-[5px]",
      )}
    />
  );
}

function MobileSheet({ onClose }: { onClose: () => void }) {
  const contact = useContact();
  const ref = useRef<HTMLDivElement>(null);
  const [openSub, setOpenSub] = useState<Mega | null>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    ref.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab" && ref.current) {
        const f = Array.from(ref.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      prevFocus?.focus();
    };
  }, []);

  const big = "flex min-h-14 w-full items-center justify-between border-b border-white/10 font-display text-2xl font-semibold text-white no-underline hover:text-white";
  const subs: Record<Mega, { label: string; href: string }[]> = {
    services: [...serviceGroups.map((g) => ({ label: g.title, href: g.href })), { label: "All services", href: "/services" }],
    destinations: [
      { label: `Study destinations (${studyDestinations.length})`, href: "/destinations#study" },
      { label: `Tourist visa destinations (${touristDestinations.length})`, href: "/destinations#travel" },
      { label: "All destinations", href: "/destinations" },
    ],
  };

  return (
    <motion.div
      ref={ref}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      className="fixed inset-0 z-60 flex flex-col overflow-y-auto bg-deep text-white"
    >
      <div className="flex items-center justify-between px-4 py-2.5">
        <span className="flex items-center gap-2.5">
          <BrandMark size={36} onDark />
          <strong className="font-display text-lg">Greenway</strong>
        </span>
        <button
          type="button"
          data-autofocus
          onClick={onClose}
          aria-label="Close menu"
          className="inline-flex size-11 items-center justify-center rounded-md border border-white/20 text-white"
        >
          <CloseIcon size={20} />
        </button>
      </div>
      <nav aria-label="Main" className="flex flex-1 flex-col px-4 pt-2">
        {mainNav.map((item) =>
          "mega" in item ? (
            <div key={item.label}>
              <button
                type="button"
                aria-expanded={openSub === item.mega}
                aria-controls={`sm-${item.mega}`}
                onClick={() => setOpenSub((s) => (s === item.mega ? null : item.mega))}
                className={cn(big, "text-left", openSub === item.mega && "border-b-0 text-gold-light")}
              >
                {item.label} <span aria-hidden="true">{openSub === item.mega ? "−" : "+"}</span>
              </button>
              <AnimatePresence initial={false}>
                {openSub === item.mega && (
                  <motion.div
                    id={`sm-${item.mega}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE_OUT }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-2 gap-1.5 border-b border-white/10 pb-2.5">
                      {subs[item.mega].map((s) => (
                        <Link key={s.href} href={s.href} onClick={onClose} className="flex min-h-11 items-center rounded-[10px] bg-white/7 px-3 text-sm text-white no-underline hover:text-white">
                          {s.label}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link key={item.label} href={item.href} onClick={onClose} className={cn(big, item.label === "Contact" && "border-b-0")}>
              {item.label}
            </Link>
          ),
        )}
      </nav>
      <div className="flex flex-col gap-2 p-4">
        <Link href="/#book" onClick={onClose} className={cn(buttonVariants({ variant: "gold", size: "lg", block: true }))}>
          Book Free Consultation
        </Link>
        <a href={contact.whatsappHref} className={cn(buttonVariants({ variant: "lineLight", size: "cta", block: true }))}>
          WhatsApp a consultant
        </a>
      </div>
    </motion.div>
  );
}
