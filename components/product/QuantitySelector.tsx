"use client";

import clsx from "clsx";
import { Minus, Plus } from "lucide-react";
import { config } from "@/data/config";
import { ars } from "@/lib/format";
import { quantityDiscount, quantityTotal } from "@/lib/pricing";

export function QuantityStepper({ value, onChange, max = 20, label = "Cantidad" }: { value: number; onChange: (n: number) => void; max?: number; label?: string }) {
  return (
    <div className="inline-flex items-center rounded-btn border-2 border-black" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} className="grid size-12 place-items-center disabled:opacity-30" aria-label="Restar uno">
        <Minus className="size-4" aria-hidden />
      </button>
      <output className="w-8 text-center text-lg font-bold tabular-nums" aria-live="polite">
        {value}
      </output>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} className="grid size-12 place-items-center disabled:opacity-30" aria-label="Sumar uno">
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}

/**
 * Cantidad + tabla de descuento por cantidad con el total en vivo.
 * Solo los modelos de tapones tienen tramos; para accesorios y packs muestra solo el selector.
 */
export function QuantitySelector({ price, qty, onChange, hasTiers, max }: { price: number; qty: number; onChange: (n: number) => void; hasTiers: boolean; max?: number }) {
  const tier = hasTiers ? quantityDiscount(qty) : null;
  const { total, savings } = hasTiers ? quantityTotal(price, qty) : { total: price * qty, savings: 0 };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <QuantityStepper value={qty} onChange={onChange} max={max} />
        <div className="text-right" aria-live="polite">
          <p className="text-xs text-muted">Total</p>
          <p className="text-xl font-extrabold">{ars(total)}</p>
          {tier && <p className="text-xs font-bold text-ship">Ahorrás {ars(savings)}</p>}
        </div>
      </div>

      {hasTiers && (
        <div>
          <ul className="grid grid-cols-4 gap-1.5 text-center text-xs" aria-label="Descuento por cantidad">
            <li>
              <button
                type="button"
                onClick={() => onChange(1)}
                className={clsx("w-full rounded-md px-1 py-2 leading-tight", qty === 1 ? "bg-black text-white" : "bg-soft hover:bg-neutral-200")}
                aria-pressed={qty === 1}
              >
                <span className="block font-bold">1 par</span>
                <span>{ars(price)}</span>
              </button>
            </li>
            {config.quantityDiscounts.map((t, i) => {
              const last = i === config.quantityDiscounts.length - 1;
              const active = tier?.minItems === t.minItems;
              return (
                <li key={t.minItems}>
                  <button
                    type="button"
                    onClick={() => onChange(t.minItems)}
                    className={clsx("w-full rounded-md px-1 py-2 leading-tight", active ? "bg-black text-white" : "bg-soft hover:bg-neutral-200")}
                    aria-pressed={active}
                  >
                    <span className="block font-bold">
                      {t.minItems}
                      {last ? "+" : ""} pares
                    </span>
                    <span className={active ? "" : "font-semibold text-sale"}>−{t.pct}%</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-1.5 text-xs text-muted">El descuento se aplica sobre todos los pares de tapones de tu bolsa, aunque sean de modelos distintos.</p>
        </div>
      )}
    </div>
  );
}
