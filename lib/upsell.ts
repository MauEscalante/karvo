import { products, firstAvailableColor } from "@/data/products";
import type { CartTotals } from "@/lib/pricing";
import type { Product } from "@/lib/types";

export type Upsell = { product: Product; reason: string | null; score: number };

/**
 * Hasta 2 sugerencias para el carrito: otro modelo para otra situación y un accesorio
 * (almohadillas de repuesto). Se priorizan las que llevan al envío gratis o al siguiente tramo.
 */
export function pickUpsells(totals: CartTotals, inCart: Product[], max = 2): Upsell[] {
  if (inCart.length === 0) return [];
  const inCartIds = new Set(inCart.map((p) => p.id));
  const coveredSituations = new Set(inCart.flatMap((p) => p.situations));

  const candidates = products.filter(
    (p) => !inCartIds.has(p.id) && p.kind !== "pack" && p.colors.some((c) => c.stock > 0) && firstAvailableColor(p),
  );

  const scored: Upsell[] = candidates.map((p) => {
    let score = 0;
    let reason: string | null = null;
    const reachesFree = !totals.shipping.reached && totals.total + p.price >= totals.shipping.threshold;
    const unlocksTier = p.kind === "model" && totals.nextTier?.itemsNeeded === 1;

    if (unlocksTier) {
      score += 3;
      reason = `Desbloqueás ${totals.nextTier!.tier.pct}% OFF`;
    }
    if (reachesFree) {
      score += 3;
      reason = reason ? `${reason} + envío gratis` : "Te da envío gratis";
    }
    if (p.kind === "model" && !p.situations.some((s) => coveredSituations.has(s))) score += 2;
    if (p.id === "almohadillas") score += 2;
    return { product: p, reason, score };
  });

  const bestModel = scored.filter((u) => u.product.kind === "model").sort((a, b) => b.score - a.score)[0];
  const bestAccessory = scored.filter((u) => u.product.kind === "accessory").sort((a, b) => b.score - a.score)[0];

  return [bestModel, bestAccessory]
    .filter((u): u is Upsell => Boolean(u))
    .sort((a, b) => b.score - a.score)
    .slice(0, max);
}
