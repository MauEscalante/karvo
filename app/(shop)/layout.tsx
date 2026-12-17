import { AnnouncementBar, CampaignBar } from "@/components/layout/Bars";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartHydrator } from "@/components/cart/CartHydrator";
import { JsonLd } from "@/components/ui/content";
import { organizationSchema } from "@/lib/seo";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#contenido" className="sr-only z-[100] rounded bg-black px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Saltar al contenido
      </a>
      <JsonLd data={organizationSchema()} />
      <AnnouncementBar />
      <CampaignBar />
      <Header />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <Footer />
      <CartHydrator />
      <CartDrawer />
      <WhatsAppButton />
      <CookieBanner />
    </>
  );
}
