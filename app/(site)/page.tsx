import Image from "next/image";
import Link from "next/link";
import heroImage from "@/public/images/hero-office.png";
import staffPhoto from "@/public/images/why-greenway-staff.jpg";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/home/section-heading";
import { DestinationsSection } from "@/components/home/destinations-section";
import { Testimonials } from "@/components/home/testimonials";
import { Faq } from "@/components/home/faq";
import { FlightPath } from "@/components/home/flight-path";
import { BusinessSchema } from "@/components/site/business-schema";
import { LocationMap } from "@/components/site/location-map";
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronRightIcon,
  ClipboardCheckIcon,
  GlobeIcon,
  IdCardIcon,
  PhoneIcon,
  ShieldCheckIcon,
  StarIcon,
  WhatsAppIcon,
  categoryIcons,
} from "@/components/icons";
import { ieltsModules, quickPaths, steps, visaCategories, whyUs } from "@/lib/site";
import { getContact, getIeltsOverview } from "@/lib/settings";
import { getFaqs, getTestimonials } from "@/lib/cms";
import { ieltsHeadline, ieltsMenuLabel } from "@/lib/ielts";
import { getPosts } from "@/lib/blog-store";
import { PostCard } from "@/components/blog/post-card";
import { KenBurns, Reveal, Stagger, StaggerItem } from "@/components/motion/motion";
import { WordReveal } from "@/components/motion/effects";
import { JourneySteps } from "@/components/motion/journey-steps";
import { CurtainReveal, SecurityPattern } from "@/components/motion/premium";
import { FestiveSlot } from "@/components/festive/festival-provider";
import { cn } from "@/lib/utils";

const cardLift = "transition-[transform,box-shadow] duration-200 motion-safe:hover:-translate-y-1 hover:shadow-card";

export default async function HomePage() {
  // From Admin → Website content (testimonials hide until one is published)
  const [testimonials, faqItems] = await Promise.all([getTestimonials(), getFaqs()]);
  return (
    <>
      <BusinessSchema />
      <Hero />
      <QuickPaths />
      <VisaCategories />
      <DestinationsSection />
      <HowItWorks />
      <WhyUs />
      <IeltsBand />
      {testimonials.length > 0 && <Testimonials items={testimonials} />}
      <EligibilityTeaser />
      <Blog />
      {/* Hidden when staff have no visible FAQs (Admin → Website content) */}
      {faqItems.length > 0 && <Faq items={faqItems} />}
      <FinalCta />
    </>
  );
}

async function Hero() {
  const contact = await getContact();
  const trust = [
    { label: `${contact.heritageYears}+ years Greenway Group`, Icon: StarIcon },
    { label: "Expert consultants", Icon: ShieldCheckIcon },
    { label: "Study & tourist visas", Icon: GlobeIcon },
  ];
  return (
    <section aria-labelledby="hero-h" className="relative flex min-h-[640px] items-end overflow-hidden bg-deep md:min-h-[680px] md:items-center">
      <KenBurns>
        <Image
          src={heroImage}
          alt="Greenway Visa Center consultants at work in the Kurunegala office"
          fill
          preload
          sizes="100vw"
          placeholder="blur"
          className="object-cover object-[60%_center] md:object-center"
        />
      </KenBurns>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgb(8_40_30/0.35)_0%,rgb(8_40_30/0.75)_45%,rgb(8_40_30/0.95)_100%)] md:bg-[linear-gradient(90deg,rgb(8_40_30/0.94)_0%,rgb(8_40_30/0.78)_42%,rgb(8_40_30/0.25)_100%)]"
      />
      {/* Passport-style security print over the dark side only, fading out before the photo */}
      <SecurityPattern className="text-gold-light/[.09] [mask-image:linear-gradient(180deg,transparent_25%,#000_70%)] md:[mask-image:linear-gradient(90deg,#000_0%,#000_35%,transparent_70%)]" />
      <FlightPath className="pointer-events-none absolute top-6 left-0 h-auto w-full opacity-95 md:top-[12%] md:right-[4%] md:left-auto md:w-[44%] md:max-w-[620px]" />
      {/* Festival stars and the clickable surprise (Admin → Festival themes) */}
      <FestiveSlot slot="stars" />
      <FestiveSlot slot="surprise" />

      <div className="container-page relative pt-7 pb-20 md:pt-24 md:pb-[120px]">
        <Stagger immediate delay={0.15} stagger={0.12} className="flex max-w-[660px] flex-col gap-4 md:gap-6">
          <StaggerItem>
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[.1em] text-gold-light uppercase md:text-[13px]">
              <span className="hidden size-2 rounded-full bg-gold-light md:block" />
              Visa consultants in Kurunegala
            </span>
          </StaggerItem>
          <StaggerItem>
            <h1 id="hero-h" className="font-display text-[42px] leading-[1.02] font-bold tracking-[-.02em] text-white md:text-[clamp(42px,5.6vw,76px)]">
              <WordReveal text="Your Visa Journey Starts Here" />
            </h1>
          </StaggerItem>
          <StaggerItem>
            <p className="max-w-[560px] text-[17px] leading-normal text-[#E3EEE7] md:text-xl md:leading-[1.55]">
              Simplifying complex visa processes with expert consultation and trusted guidance.
            </p>
          </StaggerItem>
          <StaggerItem className="flex flex-col gap-2.5 md:flex-row md:flex-wrap md:gap-3">
            <Link href="#book" className={cn(buttonVariants({ variant: "gold", size: "lg" }), "shadow-[0_12px_28px_-12px_rgb(0_0_0/0.55)] md:px-[26px]")}>
              Book Free Consultation
              <ArrowRightIcon size={18} strokeWidth={2.2} className="hidden md:block" />
            </Link>
            <Link href="/eligibility" className={buttonVariants({ variant: "ghostLight", size: "lg" })}>
              Check Your Eligibility
            </Link>
          </StaggerItem>
          <StaggerItem as="ul" className="flex flex-wrap gap-2 text-[13px] text-white md:mt-2 md:gap-2.5 md:text-sm">
            {trust.map(({ label, Icon }) => (
              <li key={label} className="inline-flex items-center gap-2 rounded-full border border-white/28 bg-deep/55 px-3 py-[7px] backdrop-blur-sm md:px-3.5 md:py-2">
                <Icon size={16} className="hidden text-gold-light md:block" />
                {label}
              </li>
            ))}
          </StaggerItem>
        </Stagger>
      </div>

      {/* Sits above the "I want to…" panel, which overlaps the hero by 56px */}
      <Reveal immediate delay={0.8} x={32} y={0} className="absolute right-[max(24px,calc((100%-1280px)/2+24px))] bottom-[88px] hidden md:block">
      <div className="flex max-w-[300px] items-center gap-3 rounded-[18px] bg-white px-[18px] py-3.5 text-sm leading-snug text-ink shadow-[0_20px_40px_-20px_rgb(0_0_0/0.5)]">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-[#E6F2EA] text-[#17804A]">
          <IdCardIcon size={22} />
        </span>
        <span>
          <strong className="block text-deep">Free consultations, always</strong>
          <span className="text-[#4A5A52]">In office or online{contact.openDays && ` · ${contact.openDays}`}</span>
        </span>
      </div>
      </Reveal>
    </section>
  );
}

async function QuickPaths() {
  const ielts = await getIeltsOverview();
  return (
    <section aria-labelledby="path-h" className="container-page relative -mt-12 pb-10 md:-mt-14 md:pb-[72px]">
      <Reveal immediate delay={0.5} y={32} className="rounded-xl border border-white/8 bg-deep p-5 text-white shadow-float md:rounded-2xl md:p-7">
        <h2 id="path-h" className="mb-3.5 font-display text-[22px] font-semibold md:mb-[18px] md:text-2xl">I want to…</h2>
        {/* Tablet/small desktop: 6-col grid → 3 cards on top, 2 wider below (rows fill edge to edge). desk (≥1100px): one row of 5. */}
        <Stagger immediate delay={0.7} stagger={0.07} className="grid grid-cols-1 gap-2 md:grid-cols-6 md:gap-4 desk:grid-cols-5">
          {quickPaths.map((p, i) => (
            <StaggerItem key={p.n} className={cn("desk:col-span-1", i < 3 ? "md:col-span-2" : "md:col-span-3")}>
            <Link
              href={p.href}
              className={cn(
                "flex h-full min-h-14 items-center gap-3 rounded-[14px] border border-white/14 bg-white/7 px-4 font-semibold text-white no-underline hover:bg-white/10 hover:text-white md:min-h-[72px] md:rounded-lg md:bg-white/6 md:py-4",
                cardLift,
              )}
            >
              {/* Number badge hidden from 1100px to 1280px, where five cards in a row are too narrow for it */}
              <span className="hidden size-10 shrink-0 items-center justify-center rounded-md bg-gold-light/16 font-display text-[15px] text-gold-light md:inline-flex desk:hidden xl:inline-flex">{p.n}</span>
              <span className="flex flex-col">
                <span>{p.title}</span>
                <span className="hidden text-[13px] font-normal text-on-deep-soft md:inline">{p.n === "05" ? ieltsMenuLabel(ielts) : p.sub}</span>
              </span>
              <ArrowRightIcon size={18} className="ml-auto text-gold-light md:hidden" />
            </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </Reveal>
    </section>
  );
}

function VisaCategories() {
  return (
    <section aria-labelledby="cat-h" className="container-page pb-10 md:pb-[88px]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-6 md:mb-7">
        <SectionHeading id="cat-h" eyebrow="Visa services" title="Visa categories we handle" mobileTitle="Visa categories" />
        <Link href="/services" className="hidden min-h-11 items-center font-semibold md:inline-flex">All services →</Link>
      </div>
      <Stagger className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4 desk:grid-cols-5">
        {visaCategories.map((c) => {
          const Icon = categoryIcons[c.icon];
          return (
            <StaggerItem key={c.title}>
            <article
              className={cn(
                "relative flex h-full items-center gap-3.5 rounded-[18px] border border-border bg-surface p-4 md:flex-col md:items-stretch md:rounded-xl md:p-6",
                cardLift,
              )}
            >
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-mint text-primary">
                <Icon size={24} />
              </span>
              <div className="flex flex-1 flex-col gap-0.5 md:gap-3.5">
                <h3 className="font-display text-lg font-semibold text-heading md:text-xl">{c.title}</h3>
                <p className="text-sm leading-snug text-muted md:flex-1 md:text-[15px] md:leading-normal">{c.desc}</p>
              </div>
              <Link href={c.href} className="absolute inset-0 text-[0px] md:static md:inline-flex md:min-h-11 md:items-center md:text-[15px] md:font-semibold">
                Learn more<span className="sr-only"> about {c.title}</span> →
              </Link>
              <ChevronRightIcon size={18} className="text-primary md:hidden" />
            </article>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}

function HowItWorks() {
  return (
    <section aria-labelledby="how-h" className="container-page pb-10 md:pb-[88px]">
      <SectionHeading id="how-h" eyebrow="How it works" title="Five clear steps, one team beside you" mobileTitle="How it works" className="mb-5 md:mb-10" />
      <JourneySteps steps={steps} />
    </section>
  );
}

async function WhyUs() {
  const { heritageYears } = await getContact();
  return (
    <section aria-labelledby="why-h" className="container-page pb-10 md:pb-[88px]">
      <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
        {/* drop-shadow (not box-shadow): it follows the curtain as the photo is revealed */}
        <div className="hidden [filter:drop-shadow(0_24px_40px_rgb(11_59_44/0.22))] md:block">
          <CurtainReveal className="relative aspect-[5/4] rounded-3xl">
            <Image
              src={staffPhoto}
              alt="Greenway Visa Center staff greeting visitors with “Ayubowan” at the Kurunegala office, with consultants at work behind them"
              fill
              sizes="(min-width: 1280px) 600px, 50vw"
              placeholder="blur"
              className="object-cover"
            />
          </CurtainReveal>
        </div>
        <div>
          <SectionHeading id="why-h" eyebrow="Why Greenway" title="Guidance families can trust" mobileTitle="Why Greenway" className="mb-4 md:mb-7" />
          <Stagger as="ul" className="flex flex-col gap-3.5 md:gap-[18px]">
            {whyUs.map((w) => ({ ...w, title: w.title.replace("{years}", String(heritageYears)) })).map((w) => (
              <StaggerItem as="li" key={w.title} className="flex items-start gap-3 md:gap-4">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-cream text-gold-text md:size-10 md:rounded-md">
                  <CheckIcon size={18} strokeWidth={2.4} />
                </span>
                <span>
                  <strong className="block pt-[5px] text-base text-heading md:mb-0.5 md:pt-0 md:text-[17px]">{w.title}</strong>
                  <span className="hidden text-[15px] leading-normal text-muted md:inline">{w.desc}</span>
                </span>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}

async function IeltsBand() {
  const ielts = await getIeltsOverview();
  return (
    <section id="ielts" aria-labelledby="ielts-h" className="container-page scroll-mt-24 pb-10 md:pb-[88px]">
      <Reveal y={40} className="grid grid-cols-1 items-center gap-3.5 overflow-hidden rounded-2xl bg-deep p-6 text-white md:grid-cols-2 md:gap-10 md:rounded-3xl md:p-12">
        <div>
          <Badge variant="gold" className="text-xs md:px-3 md:py-1.5 md:text-[13px]">New Batch Registration</Badge>
          <h2 id="ielts-h" className="mt-3.5 mb-2.5 font-display text-[30px] leading-[1.08] font-bold md:mt-[18px] md:mb-3 md:text-[44px] md:leading-[1.05]">
            IELTS Preparation<span className="hidden md:inline"> with professional trainers</span>
          </h2>
          <p className="mb-3.5 text-[15px] leading-[1.55] text-on-deep-muted md:mb-6 md:text-[17px] md:leading-relaxed">
            <span className="md:hidden">Professional trainers · all four modules · mock exams with feedback · limited seats.</span>
            <span className="hidden md:inline">All four modules, mock exams with individual feedback, and small classes so every student gets attention.</span>
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/contact?service=IELTS%20Preparation" className={cn(buttonVariants({ variant: "gold", size: "lg" }), "w-full md:w-auto md:px-[26px]")}>
              Register for IELTS
            </Link>
            <span className="inline-flex items-center gap-2 text-sm text-gold-light">
              <span className="size-2 rounded-full bg-gold-light" />
              {ieltsHeadline(ielts)}
            </span>
          </div>
        </div>
        <Stagger as="ul" delay={0.3} stagger={0.1} className="hidden grid-cols-2 gap-3.5 md:grid">
          {ieltsModules.map((m) => (
            <StaggerItem as="li" key={m.title} className="rounded-[18px] border border-white/14 bg-white/6 p-5">
              <strong className="mb-1.5 block font-display text-xl">{m.title}</strong>
              <span className="text-sm text-on-deep-soft">{m.desc}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </Reveal>
    </section>
  );
}

function EligibilityTeaser() {
  return (
    <section aria-labelledby="elig-h" className="container-page pb-10 md:pb-[88px]">
      <Reveal y={0} scale={0.96} className="flex flex-col gap-3 rounded-2xl bg-cream p-6 md:flex-row md:flex-wrap md:items-center md:gap-8 md:rounded-3xl md:px-12 md:py-10">
        <span className="hidden size-[72px] items-center justify-center rounded-[20px] bg-surface text-gold-text md:inline-flex">
          <ClipboardCheckIcon size={34} />
        </span>
        <div className="md:flex-[1_1_420px]">
          <h2 id="elig-h" className="mb-1.5 font-display text-2xl leading-tight font-bold text-heading md:text-[30px]">
            <span className="hidden md:inline">Not sure where you stand? </span>Check your eligibility in 2 minutes
            <span className="hidden md:inline">.</span>
          </h2>
          <p className="text-[15px] text-cream-foreground md:text-base">
            <span className="md:hidden">A few quick questions, one per screen.</span>
            <span className="hidden md:inline">A few quick questions for study, travel or family visits. No documents needed. A consultant follows up with your options.</span>
          </p>
        </div>
        <Link href="/eligibility" className={cn(buttonVariants({ variant: "deep", size: "lg" }), "h-[52px] md:h-14 md:px-[26px]")}>
          Start free check
        </Link>
      </Reveal>
    </section>
  );
}

async function Blog() {
  const posts = (await getPosts()).slice(0, 3);
  if (posts.length === 0) return null;
  return (
    <section aria-labelledby="blog-h" className="container-page pb-10 md:pb-[88px]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4 md:mb-7">
        <SectionHeading id="blog-h" title="Latest visa updates" mobileTitle="Visa updates" />
        <Link href="/blog" className="inline-flex min-h-11 items-center font-semibold">All articles →</Link>
      </div>
      <Stagger className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-6">
        {posts.map((p) => (
          <StaggerItem key={p.slug}>
            <PostCard post={p} compact />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

async function FinalCta() {
  const contact = await getContact();
  return (
    <section id="book" aria-labelledby="cta-h" className="container-page scroll-mt-24 pb-10 md:pb-[88px]">
      <Reveal y={40} className="grid grid-cols-1 items-stretch gap-3.5 rounded-2xl border border-border bg-surface p-[22px] md:grid-cols-2 md:gap-10 md:rounded-3xl md:p-10">
        <div className="flex flex-col justify-center gap-3.5 md:gap-[18px]">
          <h2 id="cta-h" className="font-display text-[28px] leading-[1.1] font-bold text-heading md:text-[44px] md:leading-[1.05]">
            Talk to a consultant today
          </h2>
          <p className="text-sm text-muted md:text-[17px]">
            {contact.address}
            <span className="md:hidden"><br /></span>
            <span className="hidden md:inline"> · </span>
            {contact.hours}
          </p>
          <div className="hidden flex-wrap gap-3 md:flex">
            <a href={contact.phoneHref} className={buttonVariants({ variant: "outline", size: "cta" })}>
              <PhoneIcon size={18} />
              {contact.phoneDisplay}
            </a>
            <a href={contact.whatsappHref} className={buttonVariants({ variant: "whatsapp", size: "cta" })}>
              <WhatsAppIcon size={18} />
              WhatsApp
            </a>
            <Link href="/contact" className={buttonVariants({ variant: "accent", size: "cta" })}>
              Book a consultation
            </Link>
          </div>
        </div>
        <LocationMap loadOn="lazy" className="min-h-[220px] rounded-lg md:min-h-[300px] md:rounded-xl">
          <a
            href={contact.mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute right-3 bottom-3 rounded-md bg-white px-3.5 py-2.5 text-sm font-semibold text-[#17804A] no-underline shadow-[0_10px_24px_-12px_rgb(11_59_44/0.5)] hover:text-deep"
          >
            Get directions ↗
          </a>
        </LocationMap>
      </Reveal>
    </section>
  );
}
