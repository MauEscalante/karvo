import type { Metadata } from "next";
import { accessories, models, packs } from "@/data/products";
import { SituationGrid } from "@/components/home/HomeSections";
import { ProductGrid } from "@/components/product/ProductCard";
import { Container } from "@/components/ui/content";
import { SectionTitle } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Todos los productos",
  description: "Tapones auditivos reutilizables Karvo, packs y accesorios. 3 cuotas sin interés y 15% OFF con transferencia.",
  alternates: { canonical: "/productos" },
};

export default function AllProductsPage() {
  return (
    <Container className="space-y-14 py-8 md:py-12">
      <h1 className="font-display text-4xl font-bold uppercase md:text-5xl">Todos los productos</h1>
      <section aria-labelledby="t-models">
        <SectionTitle id="t-models" title="Tapones" />
        <ProductGrid products={models} priorityCount={2} />
      </section>
      <section aria-labelledby="t-packs">
        <SectionTitle id="t-packs" title="Packs" />
        <ProductGrid products={packs} />
      </section>
      <section aria-labelledby="t-acc">
        <SectionTitle id="t-acc" title="Accesorios" />
        <ProductGrid products={accessories} />
      </section>
      <SituationGrid title="¿No sabés cuál? Empezá por tu situación" />
    </Container>
  );
}
