"use client";

import { useRef } from "react";
import clsx from "clsx";
import type { ProductColor } from "@/lib/types";

/**
 * Selector de color accesible (radiogroup): flechas para moverse, Enter/Espacio para elegir.
 * Los colores sin stock se muestran tachados pero se pueden enfocar (para "Avisarme").
 */
export function ColorSwatches({
  colors,
  value,
  onChange,
  stock,
  size = "sm",
  label = "Color",
  showName = false,
}: {
  colors: ProductColor[];
  value: string;
  onChange: (name: string) => void;
  /** Stock en vivo por color (si no, usa el del catálogo). */
  stock?: Record<string, number>;
  size?: "sm" | "lg";
  label?: string;
  showName?: boolean;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const idx = Math.max(0, colors.findIndex((c) => c.name === value));
  const stockOf = (c: ProductColor) => stock?.[c.name] ?? c.stock;

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    let next = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % colors.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + colors.length) % colors.length;
    else return;
    e.preventDefault();
    onChange(colors[next].name);
    refs.current[next]?.focus();
  }

  const dim = size === "lg" ? "size-10" : "size-6";

  return (
    <div>
      {showName && (
        <p className="mb-2 text-[15px]">
          <span className="font-semibold">{label}:</span> {value}
          {stockOf(colors[idx]) <= 0 && <span className="ml-1 text-sale">· Sin stock</span>}
        </p>
      )}
      <div role="radiogroup" aria-label={label} className={clsx("flex flex-wrap", size === "lg" ? "gap-2" : "gap-0.5")}>
        {colors.map((c, i) => {
          const selected = c.name === value;
          const out = stockOf(c) <= 0;
          return (
            <button
              key={c.name}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${c.name}${out ? " (sin stock)" : ""}`}
              title={`${c.name}${out ? " · sin stock" : ""}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(c.name)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={clsx("grid place-items-center rounded-full", size === "lg" ? "size-12" : "size-9")}
            >
              <span
                className={clsx(
                  "relative block overflow-hidden rounded-full border border-black/20",
                  dim,
                  selected && "ring-2 ring-black ring-offset-2",
                  out && "opacity-50",
                )}
                style={{ backgroundColor: c.hex }}
              >
                {out && <span aria-hidden className="absolute top-1/2 left-[-20%] h-0.5 w-[140%] -rotate-45 bg-black" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
