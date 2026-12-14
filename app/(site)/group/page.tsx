import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/home/section-heading";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ArrowRightIcon, ArrowUpRightIcon, BuildingIcon, CalendarIcon, CheckIcon, ShieldCheckIcon, StarIcon } from "@/components/icons";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/motion";
import { chairman, companyCountWord, groupCompanies, groupMilestones, type GroupCompany } from "@/lib/group";
import { getContact } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { FactValue, WordReveal } from "@/components/motion/effects";
import { Aurora } from "@/components/motion/premium";

export const metadata: Metadata = {
  title: "Greenway Group",
  description:
    `Greenway Group of companies in Kurunegala, since 1986: ${groupCompanies
      .map((c) => c.name)
      .join(", ")
      .replace(/, ([^,]*)$/, " and $1")}.`,
};

export default function GroupPage() {
  return (
    <>
      <Hero />
      <LogoStrip />
      <Overview />
      <Companies />
      <History />
      <ChairmanQuote />
      <CtaBand />
    </>
  );
}

/** Square logo tile. Companies without a logo yet get their initial. */
function Logo({ company, className, sizes }: { company: GroupCompany; className?: string; sizes: string }) {
  return (
    <span className={cn("relative block shrink-0 overflow-hidden rounded-[18px] border border-border bg-white", className)}>
      {company.logo ? (
        <Image
          src={company.logo}
          alt={`${company.name} logo`}
          fill
          sizes={sizes}
          className={company.logoFit === "cover" ? "object-cover" : "object-contain p-1.5"}
          style={company.logoPosition ? { objectPosition: company.logoPosition } : undefined}
        />
      ) : (
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center bg-mint font-display text-3xl font-bold text-primary">
          {company.name.trim()[0]}
        </span>
      )}
    </span>
  );
}

/**
 * Faint, tilted pattern of the company logos behind the hero. Decorative only: grey, mostly transparent,
 * and darker on the text side so the headline stays easy to read.
 */
/**
 * A slow, endless strip of the group's companies under the hero. Pure CSS (animate-marquee in globals.css):
 * the row holds 4 identical copies and slides by half its width, so the loop is seamless on any screen.
 * Pauses on hover and while a link has keyboard focus. Reduced motion: one still, centred row.
 * Only the first copy is visible to screen readers and the keyboard; the rest are decoration.
 */
function LogoStrip() {
  const COPIES = 4;
  return (
    <section aria-label="Companies in Greenway Group" className="overflow-hidden border-b border-border bg-surface py-5 md:py-7">
      <div className="group/strip [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)] motion-reduce:[mask-image:none]">
        <ul className="flex w-max animate-marquee [animation-duration:80s] group-hover/strip:[animation-play-state:paused] group-focus-within/strip:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-3">
          {Array.from({ length: COPIES }, (_, copy) =>
            groupCompanies.map((c) => (
              <li key={`${copy}-${c.slug}`} aria-hidden={copy > 0 || undefined} className={cn("shrink-0 px-3 md:px-5", copy > 0 && "motion-reduce:hidden")}>
                <a
                  href={`#${c.slug}`}
                  tabIndex={copy > 0 ? -1 : undefined}
                  className="flex items-center gap-3 rounded-[14px] px-2 py-1.5 no-underline transition-colors hover:bg-mint"
                >
                  <Logo company={c} sizes="56px" className="size-11 rounded-[12px] md:size-12" />
                  <span className="text-sm font-semibold whitespace-nowrap text-heading md:text-[15px]">{c.name}</span>
                </a>
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}

function LogoBackdrop() {
  const logos = groupCompanies.filter((c) => c.logo && !c.logoIsPhoto);
  const cols = 9;
  const rows = 6;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute top-1/2 left-1/2 grid w-[1500px] -translate-x-1/2 -translate-y-1/2 -rotate-12 gap-5 opacity-[.13] grayscale md:w-[1900px] md:gap-7"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: cols * rows }, (_, i) => {
          // Shift each row so the same logo never sits next to or directly under itself
          const row = Math.floor(i / cols);
          const c = logos[(i + row * 2) % logos.length];
          return (
            <span key={i} className="relative aspect-square overflow-hidden rounded-[22px]">
              <Image src={c.logo!} alt="" fill sizes="200px" className="object-cover" />
            </span>
          );
        })}
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(8_40_30/0.65)_0%,rgb(8_40_30/0.8)_100%)] lg:bg-[linear-gradient(90deg,rgb(8_40_30/0.9)_0%,rgb(8_40_30/0.7)_50%,rgb(8_40_30/0.35)_100%)]" />
    </div>
  );
}

function Hero() {
  return (
    <section aria-labelledby="group-h" className="relative overflow-hidden bg-deep text-white">
      <LogoBackdrop />
      <div className="container-page relative grid grid-cols-1 items-center gap-10 pt-16 pb-12 md:pt-24 md:pb-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)] lg:gap-16">
        <div>
          <nav aria-label="Breadcrumb" className="mb-6 text-sm">
            <ol className="flex gap-2 text-on-deep-muted">
              <li>
                <Link href="/" className="text-on-deep-muted hover:text-white">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">
                Greenway Group
              </li>
            </ol>
          </nav>
          <Stagger immediate delay={0.15} stagger={0.12} className="flex max-w-[640px] flex-col gap-4 md:gap-5">
            <StaggerItem
              as="span"
              className="inline-flex items-center gap-2 text-xs font-semibold tracking-[.1em] text-gold-light uppercase md:text-[13px]"
            >
              <span className="size-2 rounded-full bg-gold-light" />
              Greenway Group of companies
            </StaggerItem>
            <StaggerItem>
              <h1
                id="group-h"
                className="font-display text-[40px] leading-[1.04] font-bold tracking-[-.02em] md:text-[clamp(44px,5vw,64px)]"
              >
                <WordReveal text={`${companyCountWord[0].toUpperCase() + companyCountWord.slice(1)} companies, one family name`} />
              </h1>
            </StaggerItem>
            <StaggerItem as="span" className="block text-[17px] leading-relaxed text-[#E3EEE7] md:text-xl">
              What began in 1986 as one foreign employment agency in Kurunegala has grown into a group serving families in
              work, land, education, training and travel.
            </StaggerItem>
          </Stagger>
        </div>

        {/* Logo wall (large screens). On phones the company cards below show the same logos */}
        <Stagger as="ul" delay={0.35} stagger={0.07} className={cn("hidden gap-3 lg:grid", groupCompanies.length > 6 ? "grid-cols-4" : "grid-cols-3")}>
          {groupCompanies.map((c) => (
            <StaggerItem as="li" key={c.slug}>
              <a
                href={`#${c.slug}`}
                className="group flex flex-col items-center gap-2 rounded-[20px] border border-white/12 bg-white/6 p-3 text-center no-underline transition-colors hover:bg-white/12"
              >
                <Logo company={c} sizes="120px" className="aspect-square w-full border-white/20" />
                <span className="text-[13px] leading-tight font-semibold text-white">{c.name}</span>
              </a>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

async function Overview() {
  const contact = await getContact();
  const facts = [
    { value: "1986", label: "the year Greenway Agencies opened", Icon: CalendarIcon },
    { value: `${contact.heritageYears}+`, label: "years serving Kurunegala families", Icon: StarIcon },
    { value: String(groupCompanies.length), label: "companies in the group", Icon: BuildingIcon },
    { value: "No. 788", label: "SLBFE foreign employment licence", Icon: ShieldCheckIcon },
  ];
  return (
    <section aria-labelledby="overview-h" className="container-page py-14 md:py-[88px]">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] lg:gap-16">
        <div>
          <SectionHeading id="overview-h" eyebrow="Who we are" title="Rooted in Kurunegala for four decades" mobileTitle="Who we are" className="mb-6" />
          <Reveal delay={0.1} className="flex flex-col gap-4 text-base leading-relaxed text-muted md:text-[17px]">
            <p>
              Greenway started by helping Sri Lankan workers find safe, well-paid jobs abroad. Over the years the same
              people built new companies around what families in the area kept asking for: land to build a home, good
              schools, practical training and, now, honest help with visas.
            </p>
            <p>
              Each company runs on its own, but they share one name and one way of working. When you come to Greenway
              Visa Center, you are dealing with a group that has been accountable to its neighbours for more than{" "}
              {contact.heritageYears} years.
            </p>
          </Reveal>
        </div>

        <Reveal x={32} y={0} className="rounded-3xl bg-deep p-6 text-white md:p-8">
          <Stagger as="ul" delay={0.2} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {facts.map(({ value, label, Icon }) => (
              <StaggerItem as="li" key={label} className="flex flex-col gap-2 rounded-[18px] border border-white/12 bg-white/6 p-5">
                <Icon size={22} className="text-gold-light" />
                <strong className="font-display text-[32px] leading-none">
                  <FactValue value={value} />
                </strong>
                <span className="text-sm text-on-deep-soft">{label}</span>
              </StaggerItem>
            ))}
          </Stagger>
        </Reveal>
      </div>
    </section>
  );
}

function Companies() {
  return (
    <section aria-labelledby="companies-h" className="bg-background-alt py-14 md:py-[88px]">
      <div className="container-page">
        <SectionHeading id="companies-h" eyebrow="Our companies" title="Meet the Greenway family" mobileTitle="Our companies" className="mb-8 md:mb-10" />
        <Stagger as="ul" className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5 desk:grid-cols-3">
          {groupCompanies.map((c) => (
            <StaggerItem
              as="li"
              key={c.slug}
              id={c.slug}
              className={cn(
                "flex scroll-mt-28 flex-col gap-4 rounded-xl border bg-surface p-6",
                c.current ? "border-primary shadow-[0_0_0_1px_var(--color-primary)]" : "border-border",
              )}
            >
              <div className="flex items-start gap-4">
                <Logo company={c} sizes="80px" className="size-[72px]" />
                <div className="min-w-0 pt-0.5">
                  <h3 className="font-display text-xl leading-tight font-semibold text-heading">{c.name}</h3>
                  <p className="mt-1 text-sm text-muted">{c.kind}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {c.since && <Badge variant="cream">{c.since}</Badge>}
                    {c.current && <Badge variant="featured">You’re here</Badge>}
                  </div>
                </div>
              </div>
              <p className="text-[15px] leading-relaxed text-muted">{c.summary}</p>
              {c.highlights.length > 0 && (
                <ul className="flex flex-col gap-2 text-sm text-muted-strong">
                  {c.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <CheckIcon size={16} className="mt-0.5 shrink-0 text-primary" />
                      {h}
                    </li>
                  ))}
                </ul>
              )}
              {c.link && (
                <div className="mt-auto pt-2">
                  {c.link.external ? (
                    <a
                      href={c.link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 font-semibold"
                    >
                      {c.link.label}
                      <ArrowUpRightIcon size={16} />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <Link href={c.link.href} className="inline-flex min-h-11 items-center gap-1.5 font-semibold">
                      {c.link.label}
                      <ArrowRightIcon size={16} />
                    </Link>
                  )}
                </div>
              )}
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function History() {
  return (
    <section aria-labelledby="history-h" className="container-page py-14 md:py-[88px]">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading id="history-h" eyebrow="Our history" title="Forty years, step by step" mobileTitle="Our history" className="mb-4" />
          <Reveal delay={0.1}>
            <p className="max-w-[440px] text-base leading-relaxed text-muted md:text-[17px]">
              From a single office on Colombo Road to {companyCountWord} companies, each new step grew out of what local families
              needed next.
            </p>
          </Reveal>
        </div>
        <Stagger as="ol" className="relative flex flex-col gap-7 border-l-2 border-border pl-7 md:gap-9 md:pl-9">
          {groupMilestones.map((m, i) => (
            <StaggerItem as="li" key={m.when + m.title} className="relative">
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-1 -left-[37px] size-4 rounded-full border-[3px] border-background md:-left-[45px]",
                  i === groupMilestones.length - 1 ? "bg-gold" : "bg-primary",
                )}
              />
              <p className="font-display text-sm font-bold tracking-[.06em] text-primary uppercase">{m.when}</p>
              <h3 className="mt-1 font-display text-xl font-semibold text-heading md:text-[22px]">{m.title}</h3>
              <p className="mt-1.5 max-w-[560px] text-[15px] leading-relaxed text-muted">{m.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function ChairmanQuote() {
  return (
    <section aria-label="A message from our chairman" className="container-page pb-14 md:pb-[88px]">
      <Reveal y={32} className="relative overflow-hidden rounded-3xl bg-cream px-6 py-10 md:px-14 md:py-14">
        <span aria-hidden="true" className="absolute -top-6 left-4 font-display text-[160px] leading-none text-gold/30 md:left-8">
          “
        </span>
        <figure className="relative mx-auto max-w-[760px] text-center">
          <blockquote className="font-display text-[22px] leading-snug font-semibold text-heading md:text-[30px]">
            {chairman.quote}
          </blockquote>
          <figcaption className="mt-6 text-sm text-muted md:text-base">
            <strong className="block text-heading">{chairman.name}</strong>
            {chairman.role}
          </figcaption>
        </figure>
      </Reveal>
    </section>
  );
}

function CtaBand() {
  return (
    <section aria-labelledby="group-cta-h" className="container-page pb-14 md:pb-[88px]">
      <Reveal y={0} scale={0.96} className="relative overflow-hidden rounded-3xl bg-deep px-6 py-10 text-white md:px-12 md:py-14">
        <Aurora />
        <div aria-hidden="true" className="absolute -top-24 -right-24 size-72 rounded-full border border-white/10" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-[560px]">
            <h2 id="group-cta-h" className="font-display text-[30px] leading-[1.1] font-bold md:text-[40px]">
              Planning to study or travel abroad?
            </h2>
            <p className="mt-3 text-base text-on-deep-muted md:text-lg">
              Talk to Greenway Visa Center. Consultations are always free.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/contact" className={cn(buttonVariants({ variant: "gold", size: "lg" }), "md:px-7")}>
              Book Free Consultation
            </Link>
            <Link href="/about" className={buttonVariants({ variant: "ghostLight", size: "lg" })}>
              About the Visa Center
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
