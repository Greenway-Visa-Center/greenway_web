import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import officeImage from "@/public/images/hero-office.png";
import staffPhoto from "@/public/images/why-greenway-staff.jpg";
import { SectionHeading } from "@/components/home/section-heading";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  FamilyIcon,
  GlobeIcon,
  GraduationIcon,
  IdCardIcon,
  MapPinIcon,
  PhoneIcon,
  PlaneIcon,
  SendIcon,
  ShieldCheckIcon,
  StarIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { destinations, serviceGroups, steps } from "@/lib/site";
import { getContact } from "@/lib/settings";
import { getTeam } from "@/lib/cms";
import { mediaUrl } from "@/lib/cms/schema";
import {
  KenBurns,
  Reveal,
  Stagger,
  StaggerItem,
} from "@/components/motion/motion";
import { cn } from "@/lib/utils";
import { FactValue, WordReveal } from "@/components/motion/effects";
import { Aurora, CurtainReveal } from "@/components/motion/premium";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Greenway Visa Center is the newest company in Greenway Group, trusted by families in Kurunegala for decades. Honest guidance on student, tourist and visitor visas, from first chat to arrival.",
};

const values = [
  {
    title: "Honest advice",
    desc: "We tell you your real chances even when the answer is “not yet” and what would improve them.",
    Icon: ShieldCheckIcon,
  },
  {
    title: "Transparent process",
    desc: "Clear steps, clear fees and no surprises. You always know what happens next.",
    Icon: CheckIcon,
  },
  {
    title: "End-to-end support",
    desc: "From your first consultation to settling in after you land, one team stays beside you.",
    Icon: SendIcon,
  },
  {
    title: "Families first",
    desc: "Studying abroad is a family decision. We make time for parents’ questions too.",
    Icon: FamilyIcon,
  },
];

const serviceIcons = [GraduationIcon, PlaneIcon, IdCardIcon];

const facts = [
  {
    value: "{years}+",
    label: "years of Greenway Group heritage",
    Icon: StarIcon,
  },
  {
    value: String(destinations.length),
    label: "study & travel destinations",
    Icon: GlobeIcon,
  },
  {
    value: "Free",
    label: "consultations, always. In office or online",
    Icon: IdCardIcon,
  },
  // {days} and {times} come from Admin → Site settings → Opening hours
  { value: "{days}", label: "{times} in Kurunegala", Icon: ClockIcon },
];

export default function AboutPage() {
  return (
    <>
      <PageHero />
      <Story />
      <Values />
      <Services />
      <Process />
      <Team />
      <Visit />
      <CtaBand />
    </>
  );
}

function PageHero() {
  return (
    <section
      aria-labelledby="about-h"
      className="relative flex min-h-[420px] items-end overflow-hidden bg-deep md:min-h-[480px]"
    >
      <KenBurns>
        <Image
          src={staffPhoto}
          alt="Greenway Visa Center staff welcoming visitors at the Kurunegala office"
          fill
          preload
          sizes="100vw"
          placeholder="blur"
          className="object-cover object-[78%_35%] md:object-[center_50%]"
        />
      </KenBurns>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgb(8_40_30/0.45)_0%,rgb(8_40_30/0.8)_55%,rgb(8_40_30/0.96)_100%)] md:bg-[linear-gradient(90deg,rgb(8_40_30/0.94)_0%,rgb(8_40_30/0.78)_45%,rgb(8_40_30/0.3)_100%)]"
      />
      <div className="container-page relative pt-16 pb-12 md:pt-24 md:pb-20">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm">
          <ol className="flex gap-2 text-on-deep-muted">
            <li>
              <Link href="/" className="text-on-deep-muted hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-white">
              About
            </li>
          </ol>
        </nav>
        <Stagger
          immediate
          delay={0.15}
          stagger={0.12}
          className="flex max-w-[640px] flex-col gap-4 md:gap-5"
        >
          <StaggerItem
            as="span"
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[.1em] text-gold-light uppercase md:text-[13px]"
          >
            <span className="size-2 rounded-full bg-gold-light" />
            About Greenway Visa Center
          </StaggerItem>
          <StaggerItem>
            <h1
              id="about-h"
              className="font-display text-[40px] leading-[1.04] font-bold tracking-[-.02em] text-white md:text-[clamp(44px,5vw,64px)]"
            >
              <WordReveal text="Guidance families can trust" />
            </h1>
          </StaggerItem>
          <StaggerItem
            as="span"
            className="block text-[17px] leading-relaxed text-[#E3EEE7] md:text-xl"
          >
            The newest company in a group Kurunegala families have relied on for
            over four decades. Helping students, parents and professionals take
            their next step abroad.
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}

async function Story() {
  const contact = await getContact();
  return (
    <section
      aria-labelledby="story-h"
      className="container-page py-14 md:py-[88px]"
    >
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] lg:gap-16">
        <div>
          <SectionHeading
            id="story-h"
            eyebrow="Our story"
            title={`Built on ${contact.heritageYears}+ years of Greenway Group heritage`}
            mobileTitle="Our story"
            className="mb-6"
          />
          <Reveal
            delay={0.1}
            className="flex flex-col gap-4 text-base leading-relaxed text-muted md:text-[17px]"
          >
            <p>
              Greenway Group has served families in Kurunegala for more than{" "}
              {contact.heritageYears} years. Greenway Visa Center brings that
              same reputation for honesty and care to one of the biggest
              decisions a family can make. Studying, working or living abroad.
            </p>
            <p>
              Our consultants take the time to understand each person’s goals,
              then give a realistic plan: the right country, the right course
              and the right visa with every document prepared and reviewed with
              you before it is submitted.
            </p>
            <p>
              <Link href="/group" className="inline-flex min-h-11 items-center gap-2 font-semibold">
                Meet the companies of Greenway Group <ArrowRightIcon size={16} />
              </Link>
            </p>
            {/* <p className="rounded-lg border border-dashed border-border-strong bg-surface px-4 py-3 text-sm">
              [Add your founding year, a milestone or a short message from the
              director here.]
            </p> */}
          </Reveal>
        </div>

        <Reveal
          x={32}
          y={0}
          className="rounded-3xl bg-deep p-6 text-white md:p-8"
        >
          <Stagger
            as="ul"
            delay={0.2}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {facts.map(({ value, label, Icon }) => (
              <StaggerItem
                as="li"
                key={label}
                className="flex flex-col gap-2 rounded-[18px] border border-white/12 bg-white/6 p-5"
              >
                <Icon size={22} className="text-gold-light" />
                <strong className="font-display text-[32px] leading-none">
                  <FactValue
                    value={value
                      .replace("{years}", String(contact.heritageYears))
                      .replace("{days}", contact.openDays || "By appointment")}
                  />
                </strong>
                <span className="text-sm text-on-deep-soft">
                  {label.replace(
                    "{times}",
                    contact.openTimes ?? "See opening hours",
                  )}
                </span>
              </StaggerItem>
            ))}
          </Stagger>
          <p className="mt-5 flex items-center gap-2 text-sm text-on-deep-muted">
            <MapPinIcon size={18} className="text-gold-light" />
            {contact.address}
          </p>
        </Reveal>
      </div>
    </section>
  );
}

function Values() {
  return (
    <section
      aria-labelledby="values-h"
      className="bg-background-alt py-14 md:py-[88px]"
    >
      <div className="container-page">
        <SectionHeading
          id="values-h"
          eyebrow="What we stand for"
          title="The way we work with every family"
          mobileTitle="What we stand for"
          className="mb-8 md:mb-10"
        />
        <Stagger
          as="ul"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5"
        >
          {values.map(({ title, desc, Icon }) => (
            <StaggerItem
              as="li"
              key={title}
              className="flex flex-col gap-3.5 rounded-xl border border-border bg-surface p-6"
            >
              <span className="inline-flex size-12 items-center justify-center rounded-[14px] bg-cream text-gold-text">
                <Icon size={24} />
              </span>
              <h3 className="font-display text-xl font-semibold text-heading">
                {title}
              </h3>
              <p className="text-[15px] leading-normal text-muted">{desc}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section
      aria-labelledby="services-h"
      className="container-page py-14 md:py-[88px]"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6 md:mb-10">
        <SectionHeading
          id="services-h"
          eyebrow="What we help with"
          title="One team for every step abroad"
          mobileTitle="What we help with"
        />
        <Link
          href="/eligibility"
          className="inline-flex min-h-11 items-center gap-2 font-semibold"
        >
          Not sure where to start? Check eligibility{" "}
          <ArrowRightIcon size={16} />
        </Link>
      </div>
      <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {serviceGroups.map((group, i) => {
          const Icon = serviceIcons[i];
          return (
            <StaggerItem
              key={group.title}
              className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-6"
            >
              <span className="inline-flex size-12 items-center justify-center rounded-[14px] bg-mint text-primary">
                <Icon size={24} />
              </span>
              <h3 className="font-display text-xl font-semibold text-heading">
                {group.title}
              </h3>
              <ul className="flex flex-col gap-2.5">
                {group.items.map((it) => (
                  <li
                    key={it.title}
                    className="flex items-start gap-2.5 text-[15px] text-muted-strong"
                  >
                    <CheckIcon
                      size={16}
                      strokeWidth={2.6}
                      className="mt-1 text-primary"
                    />
                    {it.title}
                  </li>
                ))}
              </ul>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}

function Process() {
  return (
    <section
      aria-labelledby="process-h"
      className="container-page pb-14 md:pb-[88px]"
    >
      <div className="rounded-3xl border border-border bg-surface p-6 md:p-10">
        <SectionHeading
          id="process-h"
          eyebrow="How we work"
          title="Five clear steps, one team beside you"
          mobileTitle="How we work"
          className="mb-8"
        />
        <Stagger
          as="ol"
          stagger={0.1}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5"
        >
          {steps.map((s, i) => (
            <StaggerItem
              as="li"
              key={s.title}
              className="flex gap-4 lg:flex-col lg:gap-3"
            >
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-deep font-display font-bold text-gold-light">
                {i + 1}
              </span>
              <span>
                <strong className="block font-display text-lg text-heading">
                  {s.title}
                </strong>
                <span className="text-[15px] leading-normal text-muted">
                  {s.desc}
                </span>
              </span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/** From Admin → Website content → Team. The section is hidden until someone is added. */
async function Team() {
  const team = await getTeam();
  if (team.length === 0) return null;
  // Fewer people than fill a desktop row: centre the heading and cards instead of leaving them on the left
  const few = team.length < 4;
  return (
    <section
      aria-labelledby="team-h"
      className="container-page pb-14 md:pb-[88px]"
    >
      <div className={cn("mb-8 md:mb-10", few && "lg:text-center")}>
        <SectionHeading
          id="team-h"
          eyebrow="Our people"
          title="Meet the team"
        />
      </div>
      <Stagger
        as="ul"
        className={
          few
            ? "flex flex-wrap justify-center gap-4 lg:gap-5"
            : "grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5"
        }
      >
        {team.map((m) => (
          <StaggerItem
            as="li"
            key={m.id}
            className={cn(
              "overflow-hidden rounded-xl border border-border bg-surface",
              few && "w-[calc(50%-8px)] lg:w-[calc(25%-15px)]",
            )}
          >
            <div className="relative aspect-[4/5] bg-mint">
              {m.photo ? (
                <Image
                  src={mediaUrl(m.photo.id)}
                  alt={m.photo.alt || m.name}
                  fill
                  sizes="(min-width: 1024px) 280px, 50vw"
                  className="object-cover object-top"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center font-display text-5xl font-bold text-primary/60"
                >
                  {m.name.trim()[0]?.toUpperCase()}
                </span>
              )}
            </div>
            <div className="p-4 md:p-5">
              <strong className="block font-display text-base text-heading md:text-lg">
                {m.name}
              </strong>
              <span className="text-[13px] text-muted md:text-sm">
                {m.role}
              </span>
              {m.bio && (
                <p className="mt-2 text-[13px] leading-relaxed text-muted">
                  {m.bio}
                </p>
              )}
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

async function Visit() {
  const contact = await getContact();
  return (
    <section
      aria-labelledby="visit-h"
      className="container-page pb-14 md:pb-[88px]"
    >
      <Reveal
        y={40}
        className="grid grid-cols-1 items-stretch gap-6 rounded-3xl border border-border bg-surface p-6 md:grid-cols-2 md:gap-10 md:p-10"
      >
        <div className="flex flex-col justify-center gap-5">
          <SectionHeading
            id="visit-h"
            eyebrow="Visit us"
            title="Come and meet us in Kurunegala"
            mobileTitle="Visit our office"
          />
          <ul className="flex flex-col gap-3.5 text-[15px] text-muted-strong">
            <li className="flex items-start gap-3">
              <MapPinIcon size={20} className="mt-0.5 text-primary" />
              {contact.address}
            </li>
            <li className="flex items-start gap-3">
              <ClockIcon size={20} className="mt-0.5 text-primary" />
              {contact.hours} · Closed Sundays &amp; public holidays
            </li>
            <li className="flex items-start gap-3">
              <PhoneIcon size={20} className="mt-0.5 text-primary" />
              <a href={contact.phoneHref} className="font-semibold">
                {contact.phoneDisplay}
              </a>
            </li>
          </ul>
          <div className="flex flex-wrap gap-3">
            <a
              href={contact.mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "deep", size: "cta" })}
            >
              Get directions
            </a>
            <a
              href={contact.whatsappHref}
              className={buttonVariants({ variant: "whatsapp", size: "cta" })}
            >
              <WhatsAppIcon size={18} />
              WhatsApp
            </a>
          </div>
        </div>
        <CurtainReveal className="min-h-[240px] rounded-xl md:min-h-[300px]">
          <Image
            src={officeImage}
            alt="Inside the Greenway Visa Center office"
            fill
            sizes="(min-width: 768px) 560px, 100vw"
            className="object-cover object-[70%_center]"
          />
          <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-deep">
            Our Kurunegala office
          </span>
        </CurtainReveal>
      </Reveal>
    </section>
  );
}

function CtaBand() {
  return (
    <section
      aria-labelledby="about-cta-h"
      className="container-page pb-14 md:pb-[88px]"
    >
      <Reveal
        y={0}
        scale={0.96}
        className="relative overflow-hidden rounded-3xl bg-deep px-6 py-10 text-white md:px-12 md:py-14"
      >
        <Aurora />
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 size-72 rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 left-1/3 size-72 rounded-full border border-white/5"
        />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-[560px]">
            <h2
              id="about-cta-h"
              className="font-display text-[30px] leading-[1.1] font-bold md:text-[40px]"
            >
              Ready to start your journey?
            </h2>
            <p className="mt-3 text-base text-on-deep-muted md:text-lg">
              Consultations are always free in our office or online.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/contact"
              className={cn(
                buttonVariants({ variant: "gold", size: "lg" }),
                "md:px-7",
              )}
            >
              Book Free Consultation
            </Link>
            <Link
              href="/eligibility"
              className={buttonVariants({ variant: "ghostLight", size: "lg" })}
            >
              Check Your Eligibility
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
