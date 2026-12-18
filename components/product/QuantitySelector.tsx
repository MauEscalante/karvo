"use client";

import { Minus, Plus } from "lucide-react";
import { ars } from "@/lib/format";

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
 * Cantidad + total en vivo, para accesorios y packs armados.
 * Los modelos de tapones usan PackSelector (packs de 1 / 2 / 4 pares con su descuento).
 */
export function QuantitySelector({ price, qty, onChange, max }: { price: number; qty: number; onChange: (n: number) => void; max?: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <QuantityStepper value={qty} onChange={onChange} max={max} />
      <div className="text-right" aria-live="polite">
        <p className="text-xs text-muted">Total</p>
        <p className="text-xl font-extrabold">{ars(price * qty)}</p>
      </div>
    </div>
  );
}
