import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { KenBurns, Stagger, StaggerItem } from "@/components/motion/motion";
import { WordReveal } from "@/components/motion/effects";
import { DestinationPhotoTransition } from "@/components/motion/photo-transition";

/** Photo header used by About-style pages: breadcrumb, eyebrow, title, lead and optional actions. */
export function PageHero({
  id,
  image,
  imagePosition = "center",
  imageAlt = "",
  mark,
  crumbs,
  eyebrow,
  title,
  lead,
  children,
  transitionSlug,
}: {
  id: string;
  /** Destination pages: the destination's slug, so its card photo morphs into this header photo */
  transitionSlug?: string;
  /** Without a photo the header shows a branded background (with `mark`, e.g. a country code) */
  image?: StaticImageData;
  mark?: string;
  imagePosition?: string;
  imageAlt?: string;
  /** Breadcrumb trail after "Home"; the last item is the current page */
  crumbs: { label: string; href?: string }[];
  eyebrow?: React.ReactNode;
  title: string;
  lead?: string;
  /** Buttons or chips under the lead */
  children?: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="relative flex min-h-[400px] items-end overflow-hidden bg-deep md:min-h-[460px]">
      {image && transitionSlug ? (
        // Destination pages: the card photo the visitor clicked grows into this header photo
        <DestinationPhotoTransition slug={transitionSlug}>
          <div className="absolute inset-0">
            <Image src={image} alt={imageAlt} fill preload sizes="100vw" placeholder="blur" className="object-cover" style={{ objectPosition: imagePosition }} />
          </div>
        </DestinationPhotoTransition>
      ) : image ? (
        <KenBurns>
          <Image src={image} alt={imageAlt} fill preload sizes="100vw" placeholder="blur" className="object-cover" style={{ objectPosition: imagePosition }} />
        </KenBurns>
      ) : (
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_80%_30%,rgb(242_199_107/0.22),transparent_45%),radial-gradient(circle_at_15%_90%,rgb(23_128_74/0.45),transparent_50%)]">
          {mark && (
            <span className="absolute top-1/2 right-[6%] hidden -translate-y-1/2 font-display text-[220px] leading-none font-bold tracking-[-.04em] text-white/[.07] select-none md:block lg:text-[280px]">
              {mark}
            </span>
          )}
        </div>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgb(8_40_30/0.5)_0%,rgb(8_40_30/0.82)_55%,rgb(8_40_30/0.96)_100%)] md:bg-[linear-gradient(90deg,rgb(8_40_30/0.95)_0%,rgb(8_40_30/0.8)_45%,rgb(8_40_30/0.35)_100%)]"
      />
      <div className="container-page relative pt-14 pb-12 md:pt-20 md:pb-16">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm">
          <ol className="flex flex-wrap gap-2 text-on-deep-muted">
            <li><Link href="/" className="text-on-deep-muted hover:text-white">Home</Link></li>
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex gap-2">
                <span aria-hidden="true">/</span>
                {c.href && i < crumbs.length - 1 ? (
                  <Link href={c.href} className="text-on-deep-muted hover:text-white">{c.label}</Link>
                ) : (
                  <span aria-current="page" className="text-white">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <Stagger immediate delay={0.15} stagger={0.1} className="flex max-w-170 flex-col gap-4 md:gap-5">
          {eyebrow && (
            <StaggerItem className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-gold-light uppercase md:text-[13px]">
              {eyebrow}
            </StaggerItem>
          )}
          <StaggerItem>
            <h1 id={id} className="font-display text-[38px] leading-[1.05] font-bold tracking-[-.02em] text-white md:text-[clamp(44px,5vw,60px)]">
              <WordReveal text={title} />
            </h1>
          </StaggerItem>
          {lead && (
            <StaggerItem as="span" className="block text-[17px] leading-relaxed text-[#E3EEE7] md:text-xl">
              {lead}
            </StaggerItem>
          )}
          {children && <StaggerItem className="mt-1 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">{children}</StaggerItem>}
        </Stagger>
      </div>
    </section>
  );
}
