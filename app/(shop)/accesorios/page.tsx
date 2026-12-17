import type { Metadata } from "next";
import { accessories } from "@/data/products";
import { ProductGrid } from "@/components/product/ProductCard";
import { Container } from "@/components/ui/content";

export const metadata: Metadata = {
  title: "Accesorios: almohadillas de repuesto y estuche",
  description: "Almohadillas de silicona de repuesto en 4 talles y estuche de viaje para tus tapones Karvo.",
  alternates: { canonical: "/accesorios" },
};

export default function AccessoriesPage() {
  return (
    <Container className="space-y-8 py-8 md:py-12">
      <div>
        <h1 className="font-display text-4xl font-bold uppercase md:text-5xl">Accesorios</h1>
        <p className="mt-2 text-muted">Almohadillas de repuesto y estuche para que tus Karvo duren más.</p>
      </div>
      <ProductGrid products={accessories} priorityCount={2} />
    </Container>
  );
}
