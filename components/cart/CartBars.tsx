import clsx from "clsx";
import { Check, Lock, Package, ShieldCheck, Truck } from "lucide-react";
import { config } from "@/data/config";
import { ars } from "@/lib/format";
import type { FreeShippingProgress, NextTier } from "@/lib/pricing";
import type { QuantityTier } from "@/data/config";

export function FreeShippingBar({ progress }: { progress: FreeShippingProgress }) {
  return (
    <div className="rounded-lg bg-soft p-3">
      <p className="flex items-center gap-2 text-sm" aria-live="polite">
        <Truck className={clsx("size-4 shrink-0", progress.reached ? "text-ship" : "text-black")} aria-hidden />
        {progress.reached ? (
          <span className="font-semibold text-ship">¡Genial! Tenés envío gratis</span>
        ) : (
          <span>
            ¡Estás a <strong>{ars(progress.remaining)}</strong> de tener envío gratis!
          </span>
        )}
      </p>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-white"
        role="progressbar"
        aria-label="Progreso hacia el envío gratis"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress.pct)}
      >
        <div className={clsx("h-full rounded-full transition-[width] duration-500", progress.reached ? "bg-ship" : "bg-brand")} style={{ width: `${progress.pct}%` }} />
      </div>
    </div>
  );
}

export function QuantityTierBar({ eligibleCount, tier, nextTier }: { eligibleCount: number; tier: QuantityTier | null; nextTier: NextTier | null }) {
  if (eligibleCount === 0) return null;
  const tiers = config.quantityDiscounts;
  return (
    <div className="rounded-lg border border-line p-3">
      <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${tiers.length}, minmax(0, 1fr))` }} aria-label="Descuentos por cantidad">
        {tiers.map((t, i) => {
          const isLast = i === tiers.length - 1;
          const active = tier?.minItems === t.minItems;
          const reached = eligibleCount >= t.minItems;
          return (
            <li
              key={t.minItems}
              aria-current={active ? "step" : undefined}
              className={clsx(
                "rounded-md px-1 py-1.5 text-center text-xs leading-tight",
                active ? "bg-black font-bold text-white" : reached ? "bg-soft text-black" : "bg-white text-muted ring-1 ring-line",
              )}
            >
              <span className="block font-semibold">
                {t.minItems}
                {isLast ? "+" : ""} pares
              </span>
              <span>{t.pct}% OFF</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-sm" aria-live="polite">
        {nextTier ? (
          <strong>{nextTier.message}</strong>
        ) : (
          <span className="flex items-center gap-1 font-semibold text-ship">
            <Check className="size-4" aria-hidden /> Tenés el máximo descuento: {tier?.pct}% OFF
          </span>
        )}
      </p>
    </div>
  );
}

export function TrustBadges({ className, compact }: { className?: string; compact?: boolean }) {
  const items = [
    { icon: ShieldCheck, text: `${config.warrantyDays} días de garantía` },
    { icon: Lock, text: "Pago 100% seguro" },
    { icon: Package, text: "Envío a todo el país" },
  ];
  return (
    <ul className={clsx("grid grid-cols-3 gap-2 text-center", compact ? "text-[11px]" : "text-xs", className)}>
      {items.map(({ icon: Icon, text }) => (
        <li key={text} className="flex flex-col items-center gap-1">
          <Icon className="size-5" aria-hidden />
          <span className="leading-tight">{text}</span>
        </li>
      ))}
    </ul>
  );
}
