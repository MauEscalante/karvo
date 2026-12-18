"use client";

import { useId } from "react";
import clsx from "clsx";
import { Gift } from "lucide-react";
import { config } from "@/data/config";
import { ars, arsCents } from "@/lib/format";
import { discountPct, packPricing } from "@/lib/pricing";
import type { Product, ProductColor } from "@/lib/types";
import { Badge } from "@/components/ui/primitives";
import { InstallmentsButton } from "./InstallmentsModal";

/** Stock en vivo de un color (si todavía no llegó, el del catálogo). */
export function colorStock(c: ProductColor, stock?: Record<string, number>): number {
  return stock?.[c.name] ?? c.stock;
}

/** "+1 SET DE ALMOHADILLAS DE REGALO" → "1 set de almohadillas de regalo" */
const giftText = (label: string) => label.replace(/^\+\s?/, "").toLowerCase();

/**
 * Packs de la ficha (Llevá 1 / 2 / 4 pares) como tarjetas de radio, con precio por par, total,
 * cuotas y transferencia. En el pack elegido se elige el color de cada par.
 * Todas las cifras salen de packPricing → son las mismas que después muestra el carrito.
 */
export function PackSelector({
  product,
  pairs,
  stock,
  error,
  onSizeChange,
  onPairColorChange,
}: {
  product: Product;
  /** Un color por par elegido; su largo es el tamaño del pack. */
  pairs: string[];
  stock?: Record<string, number>;
  /** Mensaje si se pidieron más pares de un color que su stock. */
  error?: string | null;
  onSizeChange: (size: number) => void;
  onPairColorChange: (index: number, color: string) => void;
}) {
  const id = useId();
  const sizes = config.packs.sizes;
  const selectedSize = pairs.length;
  const selected = packPricing(product.price, selectedSize);
  const off = discountPct(product.price, product.compareAtPrice);
  const showColors = product.colors.length > 1;

  return (
    <div className="space-y-3">
      <fieldset>
        <legend className="sr-only">Elegí cuántos pares llevar</legend>
        <div className="space-y-5 pt-3">
          {sizes.map((size) => {
            const p = packPricing(product.price, size);
            const isSelected = size === selectedSize;
            const isBest = config.packs.bestSellerSize === size;
            const perks = [p.pct > 0 ? `Ahorrá ${p.pct}%` : null, ...p.gifts.map((g) => giftText(g.label))].filter(Boolean).join(" + ");
            return (
              <div
                key={size}
                className={clsx(
                  "relative rounded-xl bg-white transition-colors has-focus-visible:ring-2 has-focus-visible:ring-brand has-focus-visible:ring-offset-2",
                  isSelected ? "border-2 border-black bg-soft" : "border border-neutral-300 hover:border-neutral-500",
                )}
              >
                {(p.freeShipping || isBest) && (
                  <div className="absolute -top-3 right-3 flex gap-1.5">
                    {p.freeShipping && (
                      <Badge variant="ship" className="px-2 py-1">
                        Envío gratis
                      </Badge>
                    )}
                    {isBest && (
                      <Badge variant="sale" className="px-2 py-1">
                        Más elegido
                      </Badge>
                    )}
                  </div>
                )}

                <label className="flex cursor-pointer gap-3 p-4">
                  <input
                    type="radio"
                    name={`${id}-pack`}
                    value={size}
                    checked={isSelected}
                    onChange={() => onSizeChange(size)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className={clsx("mt-1 grid size-5 shrink-0 place-items-center rounded-full border-2 bg-white", isSelected ? "border-black" : "border-neutral-400")}
                  >
                    {isSelected && <span className="size-2.5 rounded-full bg-black" />}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block font-display text-lg leading-tight font-bold">
                          Llevá {size} {size === 1 ? "par" : "pares"}
                        </span>
                        {perks && (
                          <span className="mt-1 flex items-start gap-1 text-sm leading-snug font-semibold text-ship">
                            {p.gifts.length > 0 && <Gift className="mt-0.5 size-3.5 shrink-0" aria-hidden />}
                            {perks}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 text-right leading-tight">
                        {size === 1 && off && (
                          <s className="block text-[13px] text-muted" aria-label={`Precio anterior ${ars(product.compareAtPrice!)}`}>
                            {ars(product.compareAtPrice!)}
                          </s>
                        )}
                        <span className="text-xl font-extrabold tabular-nums">{ars(p.unit)}</span>
                        <span className="text-sm font-semibold"> c/u</span>
                      </span>
                    </span>

                    <span className="mt-3 block border-t border-dashed border-neutral-300 pt-2 text-[13px] leading-snug">
                      <span className="block font-bold">Total {ars(p.total)}</span>
                      {p.installment && size >= config.packs.installmentsFromSize && (
                        <span className="block font-bold">
                          {p.installment.cuotas} cuotas sin interés de {arsCents(p.installment.amount)}
                        </span>
                      )}
                      <span className="block text-muted">o {ars(p.transfer)} con transferencia</span>
                    </span>
                  </span>
                </label>

                {isSelected && showColors && (
                  <div className="px-4 pb-4">
                    <p className="mb-1.5 grid grid-cols-[1.25rem_1fr] gap-2 pl-8 text-xs font-bold tracking-wide text-muted uppercase" aria-hidden>
                      <span>#</span>
                      <span>Color</span>
                    </p>
                    <ol className="space-y-2 pl-8">
                      {pairs.map((colorName, i) => {
                        const current = product.colors.find((c) => c.name === colorName);
                        const selectId = `${id}-pair-${i}`;
                        return (
                          <li key={i} className="grid grid-cols-[1.25rem_1fr] items-center gap-2">
                            <span className="text-sm text-muted tabular-nums" aria-hidden>
                              {i + 1}
                            </span>
                            <span className="relative">
                              <label htmlFor={selectId} className="sr-only">
                                Color del par {i + 1}
                              </label>
                              <span
                                aria-hidden
                                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 rounded-full ring-1 ring-black/20"
                                style={{ backgroundColor: current?.hex }}
                              />
                              <select
                                id={selectId}
                                value={colorName}
                                onChange={(e) => onPairColorChange(i, e.target.value)}
                                className="min-h-11 w-full rounded-btn border border-neutral-400 bg-white pr-3 pl-9 text-base"
                              >
                                {product.colors.map((c) => {
                                  const out = colorStock(c, stock) <= 0;
                                  return (
                                    <option key={c.name} value={c.name} disabled={out}>
                                      {c.name}
                                      {out ? " (sin stock)" : ""}
                                    </option>
                                  );
                                })}
                              </select>
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                    {error && (
                      <p className="mt-2 pl-8 text-sm font-semibold text-sale" role="alert">
                        {error}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </fieldset>

      {!showColors && error && (
        <p className="text-sm font-semibold text-sale" role="alert">
          {error}
        </p>
      )}

      <p className="text-[13px] text-muted">
        Precio sin impuestos nacionales {arsCents(selected.totalWithoutTaxes)} · <InstallmentsButton amount={selected.total} />
      </p>
    </div>
  );
}
