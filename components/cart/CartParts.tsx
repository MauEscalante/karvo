"use client";

import Link from "next/link";
import { Gift, Minus, Plus, Trash2 } from "lucide-react";
import { config } from "@/data/config";
import { getProductById, firstAvailableColor } from "@/data/products";
import { situationColor } from "@/data/situations";
import { useCart, type ResolvedLine } from "@/lib/cart-store";
import { ars, arsCents } from "@/lib/format";
import { bestInstallment, priceWithoutTaxes, type CartTotals } from "@/lib/pricing";
import type { Upsell } from "@/lib/upsell";
import { Badge, ProductImg } from "@/components/ui/primitives";

function lineImage(line: ResolvedLine) {
  const c = line.product.colors.find((x) => x.name === line.colorName) ?? line.product.colors[0];
  return c.images[0];
}

export function CartLineItem({ line, onNavigate }: { line: ResolvedLine; onNavigate?: () => void }) {
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const img = lineImage(line);
  const hasCompare = line.product.compareAtPrice && line.product.compareAtPrice > line.product.price;

  return (
    <li className="flex gap-3 py-3">
      <Link
        href={`/productos/${line.product.slug}`}
        onClick={onNavigate}
        className="relative size-20 shrink-0 overflow-hidden rounded-md"
        style={{ backgroundColor: situationColor(line.product.situations[0]).bg }}
      >
        <ProductImg src={img.src} alt={img.alt} fill sizes="80px" className="object-cover" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link href={`/productos/${line.product.slug}`} onClick={onNavigate} className="line-clamp-2 text-sm font-semibold hover:underline">
              {line.product.name}
            </Link>
            {line.product.colors.length > 1 && <p className="text-xs text-muted">Color: {line.colorName}</p>}
          </div>
          <button
            type="button"
            onClick={() => remove(line.key)}
            className="-m-2 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-soft hover:text-black"
            aria-label={`Eliminar ${line.product.name} (${line.colorName})`}
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        </div>
        <div className="mt-1 flex items-end justify-between gap-2">
          <div className="flex items-center rounded-btn border border-line" role="group" aria-label={`Cantidad de ${line.product.name}`}>
            <button type="button" className="grid size-11 place-items-center hover:bg-soft" onClick={() => setQty(line.key, line.qty - 1)} aria-label="Restar uno">
              <Minus className="size-4" aria-hidden />
            </button>
            <span className="w-7 text-center text-sm font-semibold tabular-nums" aria-live="polite">
              {line.qty}
            </span>
            <button type="button" className="grid size-11 place-items-center hover:bg-soft" onClick={() => setQty(line.key, line.qty + 1)} aria-label="Sumar uno">
              <Plus className="size-4" aria-hidden />
            </button>
          </div>
          <div className="text-right">
            {hasCompare && <s className="block text-xs text-muted">{ars(line.product.compareAtPrice! * line.qty)}</s>}
            <span className="font-bold">{ars(line.product.price * line.qty)}</span>
            {line.qty > 1 && <span className="block text-[11px] text-muted">{ars(line.product.price)} c/u</span>}
          </div>
        </div>
      </div>
    </li>
  );
}

export function GiftLines({ totals }: { totals: CartTotals }) {
  if (totals.gifts.length === 0) return null;
  return (
    <>
      {totals.gifts.map((g) => {
        const gp = g.giftProductId ? getProductById(g.giftProductId) : undefined;
        const img = gp?.colors[0].images[0];
        return (
          <li key={g.id} className="flex items-center gap-3 py-3">
            <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-md bg-soft">
              {img ? <ProductImg src={img.src} alt={img.alt} fill sizes="80px" className="object-cover" /> : <Gift aria-hidden />}
            </div>
            <div className="flex-1">
              <Badge variant="ship">Regalo</Badge>
              <p className="mt-1 text-sm font-semibold">{g.label.replace(/^\+\s?/, "")}</p>
            </div>
            <span className="text-sm font-bold text-ship">Gratis</span>
          </li>
        );
      })}
    </>
  );
}

export function UpsellCards({ upsells }: { upsells: Upsell[] }) {
  const add = useCart((s) => s.add);
  if (upsells.length === 0) return null;
  return (
    <section aria-labelledby="upsell-title" className="pt-2">
      <h3 id="upsell-title" className="mb-2 text-sm font-bold">
        Completalo con
      </h3>
      <ul className="grid grid-cols-2 gap-2">
        {upsells.map(({ product, reason }) => {
          const color = firstAvailableColor(product);
          const img = (product.colors.find((c) => c.name === color) ?? product.colors[0]).images[0];
          return (
            <li key={product.id} className="flex flex-col rounded-lg border border-line p-2">
              <div className="relative aspect-square overflow-hidden rounded-md" style={{ backgroundColor: situationColor(product.situations[0]).bg }}>
                <ProductImg src={img.src} alt={img.alt} fill sizes="160px" className="object-cover" />
              </div>
              <p className="mt-1.5 line-clamp-2 text-xs font-semibold">{product.name}</p>
              <p className="text-sm font-bold">{ars(product.price)}</p>
              {reason && <p className="text-[11px] leading-tight font-semibold text-ship">{reason}</p>}
              <button
                type="button"
                onClick={() => add(product.id, color, 1, { open: true })}
                className="mt-auto min-h-11 rounded-btn border-2 border-black text-sm font-bold hover:bg-black hover:text-white"
                aria-label={`Agregar ${product.name}`}
              >
                + Agregar
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Resumen de totales: el mismo en el drawer, /carrito y el checkout. */
export function CartSummary({ totals, shippingCost, payWithTransfer }: { totals: CartTotals; shippingCost?: number | null; payWithTransfer?: boolean }) {
  const ship = shippingCost ?? 0;
  const grand = (payWithTransfer ? totals.transferTotal : totals.total) + ship;
  const plan = bestInstallment(totals.total + ship);
  return (
    <dl className="space-y-1 text-sm">
      <div className="flex justify-between">
        <dt>Subtotal</dt>
        <dd>{ars(totals.subtotal)}</dd>
      </div>
      {totals.quantityDiscountAmount > 0 && (
        <div className="flex justify-between font-semibold text-ship">
          <dt>Descuento por cantidad ({totals.tier?.pct}%)</dt>
          <dd>−{ars(totals.quantityDiscountAmount)}</dd>
        </div>
      )}
      {payWithTransfer && (
        <div className="flex justify-between font-semibold text-ship">
          <dt>Descuento por transferencia ({config.transferDiscountPct}%)</dt>
          <dd>−{ars(totals.transferSavings)}</dd>
        </div>
      )}
      {shippingCost !== undefined && (
        <div className="flex justify-between">
          <dt>Envío</dt>
          <dd>{shippingCost === null ? "Ingresá tu código postal" : shippingCost === 0 ? <span className="font-semibold text-ship">Gratis</span> : ars(shippingCost)}</dd>
        </div>
      )}
      <div className="flex items-baseline justify-between border-t border-line pt-2">
        <dt className="text-base font-bold">Total</dt>
        <dd className="text-2xl font-extrabold">{ars(grand)}</dd>
      </div>
      <div className="flex justify-between text-xs text-muted">
        <dt>Precio sin impuestos nacionales</dt>
        <dd>{arsCents(priceWithoutTaxes(grand))}</dd>
      </div>
      {!payWithTransfer && (
        <>
          <div className="mt-2 rounded-md bg-transfer px-3 py-2 text-[15px]">
            <strong className="text-lg">{ars(totals.transferTotal + ship)}</strong> con transferencia{" "}
            <span className="font-semibold text-accent-ink">({config.transferDiscountPct}% OFF)</span>
          </div>
          {plan && (
            <p className="text-sm">
              o <strong>{plan.cuotas} cuotas sin interés</strong> de {arsCents(plan.amount)}
            </p>
          )}
        </>
      )}
    </dl>
  );
}
