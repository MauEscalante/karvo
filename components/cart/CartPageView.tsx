"use client";

import { useMemo } from "react";
import Link from "next/link";
import { toItem, track } from "@/lib/analytics";
import { useCart, useCartTotals } from "@/lib/cart-store";
import { pickUpsells } from "@/lib/upsell";
import { btn } from "@/components/ui/primitives";
import { FreeShippingBar, QuantityTierBar, TrustBadges } from "./CartBars";
import { CartLineItem, CartSummary, GiftLines, UpsellCards } from "./CartParts";

/** Página /carrito (para links directos): mismo contenido que el drawer. */
export function CartPageView() {
  const hydrated = useCart((s) => s.hydrated);
  const { resolved, totals } = useCartTotals();
  const upsells = useMemo(() => pickUpsells(totals, resolved.map((l) => l.product)), [totals, resolved]);

  if (!hydrated) return <p className="text-muted">Cargando tu bolsa…</p>;

  if (resolved.length === 0)
    return (
      <div className="rounded-xl bg-soft p-8 text-center">
        <p className="font-display text-xl font-bold">Tu bolsa está vacía</p>
        <Link href="/quiz" className={`${btn.primary} mt-4`}>
          Encontrá tus tapones
        </Link>
      </div>
    );

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-4">
        <FreeShippingBar progress={totals.shipping} />
        <QuantityTierBar eligibleCount={totals.eligibleCount} tier={totals.tier} nextTier={totals.nextTier} />
        <ul className="divide-y divide-line">
          {resolved.map((l) => (
            <CartLineItem key={l.key} line={l} />
          ))}
          <GiftLines totals={totals} />
        </ul>
        <UpsellCards upsells={upsells} />
      </div>
      <aside className="h-fit space-y-4 rounded-xl border border-line p-5 lg:sticky lg:top-28">
        <CartSummary totals={totals} />
        <Link
          href="/checkout"
          onClick={() => track("begin_checkout", { value: totals.total, items: resolved.map((l) => toItem(l.product, l.qty, l.colorName)) })}
          className={`${btn.primary} w-full`}
        >
          Iniciar compra
        </Link>
        <Link href="/productos" className="block text-center text-sm font-semibold underline">
          Seguir comprando
        </Link>
        <TrustBadges />
      </aside>
    </div>
  );
}
