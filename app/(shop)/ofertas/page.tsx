import type { Metadata } from "next";
import { config } from "@/data/config";
import { getProductById, packs, products } from "@/data/products";
import { ars } from "@/lib/format";
import { cartTotals, discountPct, transferPrice } from "@/lib/pricing";
import { PacksBanner } from "@/components/home/HomeSections";
import { CampaignInline } from "@/components/product/CampaignInline";
import { ProductCard, ProductGrid } from "@/components/product/ProductCard";
import { Container } from "@/components/ui/content";
import { SectionTitle } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Packs y ofertas",
  description: `Packs de tapones Karvo y descuentos por cantidad: ${config.quantityDiscounts
    .map((t, i, all) => `llevá ${t.minItems}${i === all.length - 1 ? " o más" : ""} con ${t.pct}% OFF`)
    .join(", ")}. ${config.transferDiscountPct}% OFF extra con transferencia.`,
  alternates: { canonical: "/ofertas" },
};

/** Cuánto saldría el pack comprando los productos sueltos, con el descuento por cantidad que aplicaría. */
function separatePrice(packId: string) {
  const pack = getProductById(packId)!;
  const items = pack.packItems ?? [];
  const list = items.reduce((n, it) => n + (getProductById(it.productId)?.price ?? 0) * it.qty, 0);
  // Mismo cálculo que el carrito: si comprás los productos sueltos, se aplica el descuento por cantidad.
  const lines = items.flatMap((it) => {
    const product = getProductById(it.productId);
    return product ? [{ product, qty: it.qty }] : [];
  });
  const withTier = cartTotals(lines).total;
  return { list, withTier };
}

export default function OffersPage() {
  const deals = products
    .filter((p) => p.kind !== "pack" && discountPct(p.price, p.compareAtPrice))
    .sort((a, b) => (discountPct(b.price, b.compareAtPrice) ?? 0) - (discountPct(a.price, a.compareAtPrice) ?? 0));

  return (
    <Container className="space-y-14 py-8 md:py-12">
      <div className="space-y-4">
        <h1 className="font-display text-4xl font-bold uppercase md:text-5xl">Packs y ofertas</h1>
        <div className="max-w-md">
          <CampaignInline />
        </div>
      </div>

      <PacksBanner />

      <section aria-labelledby="packs">
        <SectionTitle id="packs" title="Packs armados" subtitle="Más baratos que comprarlos por separado, incluso con el descuento por cantidad." />
        <ul className="grid gap-6 md:grid-cols-2">
          {packs.map((p) => {
            const sep = separatePrice(p.id);
            return (
              <li key={p.id} className="grid gap-4 rounded-2xl border border-line p-4 sm:grid-cols-[180px_1fr]">
                <ProductCard product={p} />
                <div className="space-y-2 text-[15px]">
                  <h3 className="font-display text-xl font-bold">{p.name}</h3>
                  <ul className="list-inside list-disc text-neutral-700">
                    {p.whatsInTheBox.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                  <dl className="space-y-1 rounded-lg bg-soft p-3 text-sm">
                    <div className="flex justify-between">
                      <dt>Por separado (precio de lista)</dt>
                      <dd>
                        <s>{ars(sep.list)}</s>
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt>Por separado con descuento por cantidad</dt>
                      <dd>{ars(sep.withTier)}</dd>
                    </div>
                    <div className="flex justify-between font-bold">
                      <dt>Pack</dt>
                      <dd>{ars(p.price)}</dd>
                    </div>
                    <div className="flex justify-between font-bold text-ship">
                      <dt>Ahorrás vs. por separado</dt>
                      <dd>{ars(sep.withTier - p.price)}</dd>
                    </div>
                    <div className="flex justify-between font-bold text-accent-ink">
                      <dt>Pack con transferencia</dt>
                      <dd>{ars(transferPrice(p.price))}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {deals.length > 0 && (
        <section aria-labelledby="deals">
          <SectionTitle id="deals" title="Productos con descuento" />
          <ProductGrid products={deals} />
        </section>
      )}
    </Container>
  );
}
