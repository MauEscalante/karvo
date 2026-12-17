import { models, packs, products } from "@/data/products";
import { discountPct } from "@/lib/pricing";
import { HomeHero } from "@/components/home/HomeHero";
import {
  CompareTableCompact,
  InstagramBlock,
  PacksBanner,
  ProductNumbers,
  SituationGrid,
  SocialProof,
  TrustStrip,
} from "@/components/home/HomeSections";
import { QuizRecommendation } from "@/components/home/QuizRecommendation";
import { Newsletter } from "@/components/layout/Newsletter";
import { ProductGrid } from "@/components/product/ProductCard";
import { Container } from "@/components/ui/content";
import { SectionTitle } from "@/components/ui/primitives";

export default function HomePage() {
  const bestSellers = [...models, ...packs].sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
  const deals = products
    .filter((p) => discountPct(p.price, p.compareAtPrice))
    .sort((a, b) => (discountPct(b.price, b.compareAtPrice) ?? 0) - (discountPct(a.price, a.compareAtPrice) ?? 0))
    .slice(0, 4);

  return (
    <>
      <HomeHero />
      <Container className="space-y-16 py-10 md:space-y-24 md:py-16">
        <div className="space-y-6">
          <QuizRecommendation />
          <SituationGrid />
        </div>

        <section aria-labelledby="best">
          <SectionTitle id="best" title="Los más vendidos" />
          <ProductGrid products={bestSellers} />
        </section>

        <PacksBanner />
        <TrustStrip />
        <SocialProof />
        <ProductNumbers />
        <CompareTableCompact />

        {deals.length > 0 && (
          <section aria-labelledby="deals">
            <SectionTitle id="deals" eyebrow="Mientras duren las promos" title="Ofertas limitadas" />
            <ProductGrid products={deals} />
          </section>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl bg-transfer p-6 md:p-10">
            <Newsletter />
          </section>
          <InstagramBlock />
        </div>
      </Container>
    </>
  );
}
