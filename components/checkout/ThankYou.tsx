"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { config } from "@/data/config";
import { getProductById } from "@/data/products";
import { toItem, trackPurchaseOnce } from "@/lib/analytics";
import { ars } from "@/lib/format";
import type { Order, PaymentResult } from "@/lib/payments/types";
import { btn } from "@/components/ui/primitives";

type Stored = { order: Order; transfer?: PaymentResult["transfer"]; delivery?: string };

function readLastOrder(): string | null {
  try {
    return sessionStorage.getItem("karvo-last-order");
  } catch {
    return null;
  }
}

export function ThankYou() {
  const raw = useSyncExternalStore(
    () => () => {},
    readLastOrder,
    () => null,
  );
  const data = useMemo<Stored | null>(() => {
    try {
      return raw ? (JSON.parse(raw) as Stored) : null;
    } catch {
      return null;
    }
  }, [raw]);
  const order = data?.order;

  // purchase: una sola vez por pedido (aunque recarguen la página)
  useEffect(() => {
    if (!order) return;
    trackPurchaseOnce(order.id, {
      value: order.total,
      shipping: order.shippingCost,
      payment_type: order.payment,
      items: order.lines.flatMap((l) => {
        const p = getProductById(l.productId);
        return p ? [toItem(p, l.qty, l.colorName)] : [];
      }),
    });
  }, [order]);

  const wa = `https://wa.me/${config.contact.whatsapp}?text=${encodeURIComponent(`Hola! Hice el pedido ${order?.id ?? ""} y tengo una consulta.`)}`;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white p-6 text-center md:p-10">
        <CheckCircle2 className="mx-auto size-14 text-ship" aria-hidden />
        <h1 className="mt-3 font-display text-3xl font-bold md:text-4xl">¡Gracias por tu compra!</h1>
        {order ? (
          <p className="mt-2 text-lg">
            Tu número de pedido es <strong className="font-mono">{order.id}</strong>. Te mandamos el detalle a <strong>{order.email}</strong>.
          </p>
        ) : (
          <p className="mt-2 text-lg">Te mandamos el detalle de tu pedido por email.</p>
        )}
        {data?.delivery && <p className="mt-1 text-muted">{data.delivery} (estimado, después de acreditado el pago).</p>}
      </div>

      {order?.payment === "transfer" && data?.transfer && (
        <section className="rounded-2xl border-2 border-brand bg-white p-6" aria-labelledby="pay-now">
          <h2 id="pay-now" className="font-display text-xl font-bold">
            Transferí {ars(data.transfer.amount)} para confirmar tu pedido
          </h2>
          <dl className="mt-3 grid gap-2 text-[15px] sm:grid-cols-[140px_1fr]">
            <dt className="text-muted">Alias</dt>
            <dd className="font-mono font-bold">{data.transfer.alias}</dd>
            <dt className="text-muted">CBU</dt>
            <dd className="font-mono font-bold break-all">{data.transfer.cbu}</dd>
            <dt className="text-muted">Titular</dt>
            <dd>{data.transfer.holder}</dd>
            <dt className="text-muted">Monto</dt>
            <dd className="font-bold">{ars(data.transfer.amount)}</dd>
          </dl>
          <p className="mt-3 text-sm">Tenés 48 h para transferir. Mandanos el comprobante por WhatsApp con tu número de pedido y lo despachamos.</p>
        </section>
      )}

      {order && (
        <section className="rounded-2xl bg-white p-6" aria-labelledby="summary">
          <h2 id="summary" className="mb-3 font-display text-xl font-bold">
            Resumen
          </h2>
          <ul className="space-y-1 text-[15px]">
            {order.lines.map((l) => (
              <li key={`${l.productId}-${l.colorName}`} className="flex justify-between">
                <span>
                  {l.qty} × {l.name} {l.colorName && <span className="text-muted">({l.colorName})</span>}
                </span>
                <span>{ars(l.unitPrice * l.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t border-line pt-3 text-[15px]">
            {order.quantityDiscount > 0 && (
              <div className="flex justify-between text-ship">
                <dt>Descuento por cantidad</dt>
                <dd>−{ars(order.quantityDiscount)}</dd>
              </div>
            )}
            {order.transferDiscount > 0 && (
              <div className="flex justify-between text-ship">
                <dt>Descuento por transferencia</dt>
                <dd>−{ars(order.transferDiscount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>Envío</dt>
              <dd>{order.shippingCost === 0 ? "Gratis" : ars(order.shippingCost)}</dd>
            </div>
            <div className="flex justify-between text-lg font-extrabold">
              <dt>Total</dt>
              <dd>{ars(order.total)}</dd>
            </div>
          </dl>
        </section>
      )}

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-white p-6">
          <h2 className="font-display text-lg font-bold">Mientras llegan</h2>
          <p className="mt-1 text-[15px] text-muted">Mirá cómo colocarlos y elegir el talle de almohadilla: 20 segundos que hacen toda la diferencia.</p>
          <Link href="/como-usarlos" className={`${btn.dark} mt-3`}>
            Guía de uso
          </Link>
        </div>
        <div className="rounded-2xl bg-white p-6">
          <h2 className="font-display text-lg font-bold">¿Alguna duda?</h2>
          <p className="mt-1 text-[15px] text-muted">Escribinos por WhatsApp con tu número de pedido.</p>
          <a href={wa} target="_blank" rel="noopener noreferrer" className={`${btn.outline} mt-3`}>
            <MessageCircle className="size-4" aria-hidden /> WhatsApp
          </a>
        </div>
      </section>

      <div className="text-center">
        <Link href="/" className="font-semibold underline">
          Volver a la tienda
        </Link>
      </div>
    </div>
  );
}
