import { Reveal } from "@/components/motion/motion";
import { cn } from "@/lib/utils";
import { EyebrowLine } from "@/components/motion/premium";

/** Eyebrow + H2. `mobileTitle` swaps in the shorter mobile heading from the design. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  mobileTitle,
  className,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  mobileTitle?: string;
  className?: string;
}) {
  return (
    <Reveal className={className} y={16}>
      {eyebrow && (
        <p className="mb-2 hidden text-[13px] font-semibold tracking-[.08em] text-primary uppercase md:block">
          <EyebrowLine />
          {eyebrow}
        </p>
      )}
      <h2 id={id} className={cn("font-display text-[30px] leading-[1.1] font-bold tracking-[-.01em] text-heading md:text-[40px]")}>
        {mobileTitle ? (
          <>
            <span className="md:hidden">{mobileTitle}</span>
            <span className="hidden md:inline">{title}</span>
          </>
        ) : (
          title
        )}
      </h2>
    </Reveal>
  );
}
