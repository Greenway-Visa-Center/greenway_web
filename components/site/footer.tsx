import Link from "next/link";
import { NewsletterForm } from "@/components/site/newsletter-form";
import { BrandMark } from "@/components/site/brand";
import { SecurityPattern } from "@/components/motion/premium";
import { FestiveSlot } from "@/components/festive/festival-provider";
import {
  FacebookIcon,
  InstagramIcon,
  TikTokIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { studyDestinations, touristDestinations } from "@/lib/site";
import {
  announceableClosures,
  getContact,
  getUpcomingClosures,
} from "@/lib/settings";
import { formatDateRange } from "@/lib/ielts";

const services = [
  { label: "Student Visa", href: "/services/student-visa" },
  { label: "Tourist Visa", href: "/services/tourist-visa" },
  { label: "Visitor Visa", href: "/services/visitor-visa" },
  { label: "IELTS Preparation", href: "/services/ielts-preparation" },
  { label: "Support Services", href: "/services/support-services" },
  { label: "All services", href: "/services" },
];
const dests = [
  ...studyDestinations.map((d) => ({
    label: d.code === "UK" ? "UK" : d.name,
    href: `/destinations/${d.slug}`,
  })),
  { label: `Tourist visas`, href: "/destinations#travel" },
];
const quickLinks = [
  { label: "About", href: "/about" },
  { label: "Greenway Group", href: "/group" },
  { label: "Blog", href: "/blog" },
  { label: "IELTS", href: "/services/ielts-preparation" },
  { label: "Free eligibility check", href: "/eligibility" },
  { label: "Contact", href: "/contact" },
];

function LinkList({
  items,
  twoCol = false,
}: {
  items: { label: string; href: string }[];
  twoCol?: boolean;
}) {
  return (
    <ul
      className={
        twoCol
          ? "grid grid-cols-2 gap-2.5 text-[15px]"
          : "flex flex-col gap-2.5 text-[15px]"
      }
    >
      {items.map((i) => (
        <li key={i.label}>
          <Link href={i.href} className="text-on-deep-muted hover:text-white">
            {i.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export async function Footer() {
  const contact = await getContact();
  // Announce closures in the footer from a week before
  const closures = announceableClosures(await getUpcomingClosures(), 7);
  const mobileGroups = [
    { title: "Services", items: services },
    { title: "Destinations", items: dests, twoCol: true },
    { title: "Quick links", items: quickLinks },
  ];

  return (
    <footer className="relative overflow-hidden bg-deep text-on-deep-muted">
      {/* Passport-style security print, kept very faint behind the small text */}
      <SecurityPattern className="text-gold-light/[.05]" />
      {/* Festival decoration along the top edge (Admin → Festival themes) */}
      <FestiveSlot slot="footer" />
      <div className="container-page relative pt-9 pb-[120px] md:pt-16 md:pb-8">
        {/* Desktop: contact and newsletter columns get more room than the link lists, so the
            "Part of Greenway Group" badge and the email field don't get squeezed */}
        <div className="grid grid-cols-1 gap-0 md:grid-cols-2 md:gap-10 desk:grid-cols-[1.25fr_0.8fr_1fr_1.25fr]">
          <div className="mb-[22px] flex flex-col gap-3.5 md:mb-0">
            <span className="flex items-center gap-3">
              <BrandMark size={44} onDark />
              <strong className="font-display text-[22px] leading-tight text-white">{contact.name}</strong>
            </span>
            <p className="text-sm leading-relaxed">
              {contact.address}
              <br />
              {contact.hours}
              <br />
              {closures.map((c) => (
                <span key={c.id} className="font-semibold text-gold-light">
                  Closed {formatDateRange(c.startsOn, c.endsOn)}: {c.message}
                  <br />
                </span>
              ))}
              <a
                href={contact.phoneHref}
                className="text-gold-light hover:text-white"
              >
                {contact.phoneDisplay}
              </a>
              <br />
              <a
                href={contact.whatsappHref}
                className="text-gold-light hover:text-white"
              >
                WhatsApp {contact.whatsappDisplay}
              </a>
              <br />
              <a
                href={`mailto:${contact.email}`}
                className="text-gold-light hover:text-white"
              >
                {contact.email}
              </a>
            </p>
            <Link
              href="/group"
              className="self-start rounded-full border border-gold-light/50 px-3 py-1.5 text-[11px] tracking-[.08em] text-gold-light uppercase no-underline hover:border-gold-light hover:text-white md:text-xs desk:whitespace-nowrap"
            >
              Part of Greenway Group · {contact.heritageYears}+ years
            </Link>
          </div>

          {/* Desktop columns */}
          <nav aria-label="Services" className="hidden md:block">
            <h2 className="mb-3.5 text-sm font-semibold tracking-[.08em] text-white uppercase">
              Services
            </h2>
            <LinkList items={services} />
          </nav>
          <nav aria-label="Destinations" className="hidden md:block">
            <h2 className="mb-3.5 text-sm font-semibold tracking-[.08em] text-white uppercase">
              Destinations
            </h2>
            <LinkList items={dests} twoCol />
          </nav>

          {/* Mobile accordions */}
          <div className="md:hidden">
            {mobileGroups.map((g, i) => (
              <details
                key={g.title}
                className={`group border-t border-white/14 py-1.5 ${i === mobileGroups.length - 1 ? "border-b" : ""}`}
              >
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-semibold text-white [&::-webkit-details-marker]:hidden">
                  {g.title}
                  <span
                    aria-hidden="true"
                    className="text-xl text-gold-light group-open:hidden"
                  >
                    +
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden text-xl text-gold-light group-open:inline"
                  >
                    −
                  </span>
                </summary>
                <div className="pb-3">
                  <LinkList items={g.items} twoCol={g.twoCol} />
                </div>
              </details>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-2.5 md:mt-0">
            <NewsletterForm />
            <div className="mt-2 flex gap-2">
              {[
                {
                  label: "Facebook",
                  href: contact.facebookHref,
                  Icon: FacebookIcon,
                },
                {
                  label: "Instagram",
                  href: contact.instagramHref,
                  Icon: InstagramIcon,
                },
                { label: "TikTok", href: contact.tiktokHref, Icon: TikTokIcon },
                {
                  label: "WhatsApp",
                  href: contact.whatsappHref,
                  Icon: WhatsAppIcon,
                },
              ]
                // Social profiles are hidden until real URLs are set in lib/site.ts
                .filter((s) => s.href.startsWith("http"))
                .map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex size-11 items-center justify-center rounded-md border border-white/20 text-white hover:text-gold-light"
                  >
                    <Icon size={18} />
                  </a>
                ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-between gap-4 border-t border-white/12 pt-6 text-[13px] md:mt-12">
          <span>
            © {new Date().getFullYear()} {contact.name}
          </span>
          <nav aria-label="Legal" className="flex gap-5">
            <Link
              href="/privacy"
              className="text-on-deep-muted hover:text-white"
            >
              Privacy Policy
            </Link>
            <Link href="/terms" className="text-on-deep-muted hover:text-white">
              Terms
            </Link>
            <Link href="/#faq" className="text-on-deep-muted hover:text-white">
              FAQ
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
