import Link from "next/link";
import { getSituation } from "@/data/situations";
import { ars } from "@/lib/format";
import { transferPrice } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { ProductImg } from "@/components/ui/primitives";
import { VOICES_LABEL } from "./ProductSections";

const ROWS: { label: string; get: (p: Product) => React.ReactNode }[] = [
  { label: "Ideal para", get: (p) => p.attrs.bestFor },
  { label: "Situación", get: (p) => p.situations.map((s) => getSituation(s)?.name).join(" · ") },
  { label: "Reducción de ruido", get: (p) => (p.noiseReductionDb != null ? `${p.noiseReductionDb} dB` : "Dato a confirmar") },
  { label: "¿Deja pasar voces?", get: (p) => VOICES_LABEL[p.attrs.letsVoicesThrough] },
  { label: "¿Apto para dormir de costado?", get: (p) => (p.attrs.sideSleeperFriendly ? "Sí" : "No") },
  { label: "Talles de almohadillas", get: (p) => p.earTipSizes.join(", ") },
  {
    label: "Qué incluye",
    get: (p) => (
      <ul className="list-inside list-disc">
        {p.whatsInTheBox.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ul>
    ),
  },
  { label: "Precio", get: (p) => <strong>{ars(p.price)}</strong> },
  { label: "Con transferencia", get: (p) => <strong className="text-accent-ink">{ars(transferPrice(p.price))}</strong> },
];

/** Tabla de comparación (modelos en columnas). */
export function CompareTable({ products }: { products: Product[] }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
      <table className="w-full min-w-[640px] table-fixed border-collapse text-left text-[15px]">
        <caption className="sr-only">Comparación de modelos Karvo</caption>
        <thead>
          <tr>
            <th className="w-44 p-2" />
            {products.map((p) => (
              <th key={p.id} scope="col" className="p-2 align-bottom">
                <Link href={`/productos/${p.slug}`} className="group block">
                  <span className="relative mb-2 block aspect-square overflow-hidden rounded-lg">
                    <ProductImg src={p.colors[0].images[0].src} alt="" fill sizes="200px" className="object-cover" />
                  </span>
                  <span className="font-display text-lg font-bold group-hover:underline">{p.name}</span>
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.label} className="border-t border-line align-top">
              <th scope="row" className="p-2 font-normal text-muted">
                {r.label}
              </th>
              {products.map((p) => (
                <td key={p.id} className="p-2">
                  {r.get(p)}
                </td>
              ))}
            </tr>
          ))}
          <tr className="border-t border-line">
            <td />
            {products.map((p) => (
              <td key={p.id} className="p-2">
                <Link href={`/productos/${p.slug}`} className="inline-flex min-h-11 w-full items-center justify-center rounded-btn bg-black px-3 text-sm font-bold text-white">
                  Comprar
                </Link>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
