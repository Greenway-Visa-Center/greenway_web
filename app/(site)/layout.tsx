import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { QuickContact } from "@/components/site/quick-contact";
import { PromoBannerSlot, PromoPopupSlot } from "@/components/promotions/promotion-slots";
import { FestivalProvider, FestiveGreeting, FestiveOverlay } from "@/components/festive/festival-provider";
import { getPromotions } from "@/lib/cms";
import { toPublicFestivals } from "@/lib/festivals";
import { getIeltsOverview, getSettings } from "@/lib/settings";
import { ieltsMenuLabel } from "@/lib/ielts";

export default async function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Popups and top banners from Admin → Promotions (the browser decides which one is live now),
  // and festival themes from Admin → Festival themes (likewise)
  const [promos, ielts, settings] = await Promise.all([getPromotions(), getIeltsOverview(), getSettings()]);

  return (
    <FestivalProvider festivals={toPublicFestivals(settings.festivals)}>
      <a
        href="#main"
        className="absolute -top-16 left-4 z-100 rounded-md bg-deep px-4 py-3 font-semibold text-white focus:top-3 focus:text-white"
      >
        Skip to content
      </a>
      <PromoBannerSlot promos={promos} />
      <FestiveGreeting />
      <Header ieltsLabel={ieltsMenuLabel(ielts)} />
      {/* overflow-x-clip: never let anything (e.g. a card waiting to slide in from the right) widen the page
          on phones. Unlike `hidden`, `clip` doesn't create a scroll container, so sticky elements keep working. */}
      <main id="main" className="overflow-x-clip">{children}</main>
      <Footer />
      <QuickContact />
      <PromoPopupSlot promos={promos} ielts={ielts} />
      <FestiveOverlay />
    </FestivalProvider>
  );
}
