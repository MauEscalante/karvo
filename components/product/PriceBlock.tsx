import clsx from "clsx";
import { config } from "@/data/config";
import { ars, arsCents } from "@/lib/format";
import { bestInstallment, discountPct, priceWithoutTaxes, transferPrice } from "@/lib/pricing";
import { Badge } from "@/components/ui/primitives";

/**
 * Bloque de precio. Todas las cifras salen de lib/pricing, así tarjeta, ficha y carrito muestran
 * exactamente lo mismo. Muestra cuotas Y transferencia a la vez (cada uno mira lo suyo).
 */
export function PriceBlock({
  price,
  compareAtPrice,
  variant = "compact",
  paymentsSlot,
  className,
}: {
  price: number;
  compareAtPrice?: number;
  variant?: "compact" | "full";
  /** Link "Ver medios de pago" (solo en la ficha). */
  paymentsSlot?: React.ReactNode;
  className?: string;
}) {
  const off = discountPct(price, compareAtPrice);
  const plan = bestInstallment(price);
  const transfer = transferPrice(price);

  if (variant === "compact") {
    return (
      <div className={clsx("space-y-0.5", className)}>
        <div className="min-h-4 text-[13px] text-muted">{off && <s>{ars(compareAtPrice!)}</s>}</div>
        <div className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-xl leading-none font-extrabold">{ars(price)}</span>
          {off && <span className="text-[13px] font-bold text-sale">{off}% OFF</span>}
        </div>
        {plan && (
          <p className="text-[13px] leading-snug">
            <strong>
              {plan.cuotas} × {arsCents(plan.amount)}
            </strong>{" "}
            sin interés
          </p>
        )}
        <p className="text-[13px] leading-snug font-bold text-accent-ink">
          {ars(transfer)} con transferencia
        </p>
        {price >= config.freeShippingThreshold && (
          <Badge variant="ship" className="mt-1">
            Envío gratis
          </Badge>
        )}
      </div>
    );
  }

  return (
    <div className={clsx("space-y-3", className)}>
      <div>
        {off && (
          <p className="text-[15px] text-muted">
            <s aria-label={`Precio anterior ${ars(compareAtPrice!)}`}>{ars(compareAtPrice!)}</s>
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-display text-4xl leading-none font-bold">{ars(price)}</span>
          {off && (
            <Badge variant="sale" className="text-[13px]">
              {off}% OFF
            </Badge>
          )}
        </div>
        <p className="mt-1.5 text-[13px] text-muted">Precio sin impuestos nacionales {arsCents(priceWithoutTaxes(price))}</p>
      </div>

      <div className="rounded-btn border-2 border-brand bg-transfer px-4 py-3">
        <p className="text-lg leading-tight">
          <strong className="text-2xl">{ars(transfer)}</strong> con transferencia{" "}
          <span className="font-semibold text-accent-ink">({config.transferDiscountPct}% OFF)</span>
        </p>
      </div>

      {plan && (
        <p className="text-[15px]">
          <strong>{plan.cuotas} cuotas sin interés</strong> de <strong>{arsCents(plan.amount)}</strong>
          {paymentsSlot && <> · {paymentsSlot}</>}
        </p>
      )}
    </div>
  );
}
