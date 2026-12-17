import Link from "next/link";
import { config } from "@/data/config";
import { models } from "@/data/products";
import { getSituation } from "@/data/situations";
import { ars } from "@/lib/format";
import { transferPrice } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { ProductImg, SectionTitle, btn } from "@/components/ui/primitives";
import { ProductCard } from "./ProductCard";

export const VOICES_LABEL: Record<Product["attrs"]["letsVoicesThrough"], string> = {
  si: "Sí",
  no: "No, silencio",
  parcial: "En parte",
};

/** "¿Es para mí?": 3 situaciones concretas con foto lifestyle. */
export function IsItForMe({ product }: { product: Product }) {
  if (product.perfectFor.length === 0) return null;
  return (
    <section aria-labelledby="iifm">
      <SectionTitle id="iifm" title="¿Es para mí?" />
      <ul className="grid gap-3 md:grid-cols-3">
        {product.perfectFor.map((p) => (
          <li key={p.title} className="overflow-hidden rounded-lg bg-soft">
            <div className="relative aspect-[4/3]">
              <ProductImg src={p.image.src} alt={p.image.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
            </div>
            <div className="p-4">
              <h3 className="font-display text-lg font-bold">{p.title}</h3>
              <p className="text-muted">{p.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Descripción en imágenes largas (formato landing vertical). */
export function DescriptionImages({ product }: { product: Product }) {
  if (product.descriptionImages.length === 0) return null;
  return (
    <section aria-labelledby="desc" className="mx-auto max-w-[720px]">
      <h2 id="desc" className="sr-only">
        Descripción de {product.name}
      </h2>
      {product.descriptionImages.map((img) => (
        <div key={img.src} className="relative aspect-[1080/1350] w-full">
          <ProductImg src={img.src} alt={img.alt} fill sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
        </div>
      ))}
      <div className="mt-6 grid gap-4 rounded-lg border border-line p-5 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 font-bold">Qué trae la caja</h3>
          <ul className="list-inside list-disc space-y-1 text-[15px]">
            {product.whatsInTheBox.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-2 font-bold">Ficha técnica</h3>
          <dl className="space-y-1 text-[15px]">
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Material</dt>
              <dd>Silicona [CONFIRMAR grado]</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Reducción de ruido</dt>
              <dd>{product.noiseReductionDb != null ? `${product.noiseReductionDb} dB` : "[DATO A CONFIRMAR]"}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Talles de almohadillas</dt>
              <dd>{product.earTipSizes.join(", ") || "—"}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted">Deja pasar voces</dt>
              <dd>{VOICES_LABEL[product.attrs.letsVoicesThrough]}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

export function ComplementaryCarousel({ products, title = "Para comprar con este producto" }: { products: Product[]; title?: string }) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="complementary">
      <SectionTitle id="complementary" title={title} />
      <ul className="snap-row -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:px-0">
        {products.map((p) => (
          <li key={p.id} className="w-[46%] shrink-0 md:w-auto">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function mostSimilar(product: Product): Product | undefined {
  const others = models.filter((m) => m.id !== product.id);
  return others.find((m) => m.situations.some((s) => product.situations.includes(s))) ?? others[0];
}

/** Este modelo VS el más parecido: para qué es cada uno. */
export function CompareVs({ product }: { product: Product }) {
  if (product.kind !== "model") return null;
  const other = mostSimilar(product);
  if (!other) return null;
  const rows: { label: string; get: (p: Product) => string }[] = [
    { label: "Ideal para", get: (p) => p.attrs.bestFor },
    { label: "Situación", get: (p) => p.situations.map((s) => getSituation(s)?.name).join(" · ") },
    { label: "¿Deja pasar voces?", get: (p) => VOICES_LABEL[p.attrs.letsVoicesThrough] },
    { label: "¿Para dormir de costado?", get: (p) => (p.attrs.sideSleeperFriendly ? "Sí" : "No") },
    { label: "Precio con transferencia", get: (p) => ars(transferPrice(p.price)) },
  ];
  return (
    <section aria-labelledby="vs">
      <SectionTitle id="vs" title={`${product.name} vs. ${other.name}`} subtitle="¿Dudás entre los dos? Esto es para qué sirve cada uno." />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-[15px]">
          <thead>
            <tr>
              <th className="w-1/3 py-2" />
              {[product, other].map((p) => (
                <th key={p.id} className="py-2 font-display text-lg">
                  <Link href={`/productos/${p.slug}`} className="hover:underline">
                    {p.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-line">
                <th scope="row" className="py-2.5 pr-3 font-normal text-muted">
                  {r.label}
                </th>
                <td className="py-2.5 pr-3">{r.get(product)}</td>
                <td className="py-2.5">{r.get(other)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link href={`/comparar?compare=${product.slug},${other.slug}`} className={`${btn.outline} mt-4`}>
        Compararlos en detalle
      </Link>
    </section>
  );
}

/** Link para compartir la ficha por WhatsApp. */
export function shareOnWhatsAppUrl(product: Product): string {
  const url = new URL(`/productos/${product.slug}`, config.siteUrl).toString();
  return `https://wa.me/?text=${encodeURIComponent(`Mirá ${product.name} de Karvo: ${url}`)}`;
}

export function askOnWhatsAppUrl(text: string): string {
  return `https://wa.me/${config.contact.whatsapp}?text=${encodeURIComponent(text)}`;
}
