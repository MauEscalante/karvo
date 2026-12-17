"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { getProductById } from "@/data/products";
import { situationColor } from "@/data/situations";
import { useStorageValue } from "@/lib/hooks";
import { parseStoredResult, QUIZ_STORAGE_KEY } from "@/lib/quiz";
import { ProductImg } from "@/components/ui/primitives";
import { ars } from "@/lib/format";
import { transferPrice } from "@/lib/pricing";

/** "Tu recomendación": aparece en la home si la persona ya hizo el quiz. */
export function QuizRecommendation() {
  const result = parseStoredResult(useStorageValue(QUIZ_STORAGE_KEY));
  const p = result ? getProductById(result.primaryId) : undefined;
  if (!p) return null;
  const img = p.colors[0].images[0];
  return (
    <section aria-label="Tu recomendación" className="flex items-center gap-4 rounded-xl border-2 border-black p-3 md:p-4">
      <span className="relative size-20 shrink-0 overflow-hidden rounded-lg" style={{ backgroundColor: situationColor(p.situations[0]).bg }}>
        <ProductImg src={img.src} alt={img.alt} fill sizes="80px" className="object-cover" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1 text-xs font-bold tracking-widest text-accent-ink uppercase">
          <Sparkles className="size-3.5" aria-hidden /> Tu recomendación
        </p>
        <p className="font-display text-lg font-bold">{p.name}</p>
        <p className="text-sm">
          <strong className="text-accent-ink">{ars(transferPrice(p.price))}</strong> con transferencia
        </p>
      </div>
      <Link href={`/productos/${p.slug}`} className="inline-flex min-h-11 shrink-0 items-center rounded-btn bg-black px-4 text-sm font-bold text-white">
        Ver
      </Link>
    </section>
  );
}
