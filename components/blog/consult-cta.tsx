import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/icons";
import { getContact } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { Aurora } from "@/components/motion/premium";

/** Deep-green call-to-action band used at the bottom of blog pages. */
export async function ConsultCta() {
  const contact = await getContact();
  return (
    <section aria-labelledby="blog-cta-h" className="relative overflow-hidden rounded-3xl bg-deep px-6 py-10 text-white md:px-12 md:py-12">
      <Aurora />
      <div aria-hidden="true" className="absolute -top-24 -right-24 size-72 rounded-full border border-white/10" />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-140">
          <h2 id="blog-cta-h" className="font-display text-[28px] leading-[1.1] font-bold md:text-[36px]">
            Have a question about your own plans?
          </h2>
          <p className="mt-3 text-base text-on-deep-muted">Every situation is different. Talk to a consultant. Consultations are always free.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/contact" className={cn(buttonVariants({ variant: "gold", size: "lg" }), "md:px-7")}>
            Book Free Consultation
          </Link>
          <a href={contact.whatsappHref} className={buttonVariants({ variant: "lineLight", size: "lg" })}>
            <WhatsAppIcon size={20} />
            WhatsApp us
          </a>
        </div>
      </div>
    </section>
  );
}
