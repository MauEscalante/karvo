"use client";

import { useId, useRef, useState } from "react";
import clsx from "clsx";
import { config } from "@/data/config";
import { ars, arsCents, pct } from "@/lib/format";
import { installmentPlans, transferPrice } from "@/lib/pricing";
import { Modal } from "@/components/ui/Modal";
import { PaymentLogos } from "@/components/ui/primitives";

const TABS = ["Transferencia", "Crédito", "Débito", "Efectivo"] as const;
type Tab = (typeof TABS)[number];

export function InstallmentsButton({ amount, label = "Ver medios de pago" }: { amount: number; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="font-semibold text-accent-ink underline underline-offset-2">
        {label}
      </button>
      <InstallmentsModal open={open} onClose={() => setOpen(false)} amount={amount} />
    </>
  );
}

export function InstallmentsModal({ open, onClose, amount }: { open: boolean; onClose: () => void; amount: number }) {
  const [tab, setTab] = useState<Tab>("Transferencia");
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const plans = installmentPlans(amount);
  // Mostramos también los planes que se habilitan con montos mayores, para que se entienda la regla.
  const allPlans = [...config.installments].sort((a, b) => a.cuotas - b.cuotas);

  function onKey(e: React.KeyboardEvent, i: number) {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + TABS.length) % TABS.length;
    setTab(TABS[next]);
    refs.current[next]?.focus();
  }

  return (
    <Modal open={open} onClose={onClose} title="Medios de pago" wide>
      <div role="tablist" aria-label="Medios de pago" className="mb-4 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t, i) => (
          <button
            key={t}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={tab === t}
            aria-controls={`${id}-panel`}
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
            onKeyDown={(e) => onKey(e, i)}
            className={clsx("min-h-11 shrink-0 border-b-2 px-3 text-sm font-semibold", tab === t ? "border-black" : "border-transparent text-muted")}
          >
            {t}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${TABS.indexOf(tab)}`} className="text-[15px]">
        {tab === "Transferencia" && (
          <div className="space-y-2">
            <p className="text-2xl font-extrabold">
              {ars(transferPrice(amount))}{" "}
              <span className="text-base font-semibold text-accent-ink">({config.transferDiscountPct}% OFF)</span>
            </p>
            <p>Pagás con transferencia bancaria o depósito. Al finalizar la compra te mostramos el CBU/alias y tenés 48 h para enviar el comprobante.</p>
            <p className="text-sm text-muted">El descuento se aplica sobre el total de productos (no sobre el envío).</p>
          </div>
        )}

        {tab === "Crédito" && (
          <div className="space-y-3">
            <p>Con Mercado Pago, con todas las tarjetas de crédito bancarias.</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Cuotas con tarjeta de crédito para {ars(amount)}</caption>
                <thead>
                  <tr className="border-b border-line text-xs text-muted uppercase">
                    <th className="py-2 pr-3">Cuotas</th>
                    <th className="py-2 pr-3">Valor de la cuota</th>
                    <th className="py-2 pr-3">Total</th>
                    <th className="py-2 pr-3">CFT</th>
                    <th className="py-2">TEA</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-line">
                    <td className="py-2 pr-3">1 pago</td>
                    <td className="py-2 pr-3">{ars(amount)}</td>
                    <td className="py-2 pr-3">{ars(amount)}</td>
                    <td className="py-2 pr-3 font-bold">{pct(0)}</td>
                    <td className="py-2">{pct(0)}</td>
                  </tr>
                  {allPlans.map((p) => {
                    const available = plans.find((x) => x.cuotas === p.cuotas);
                    return (
                      <tr key={p.cuotas} className={clsx("border-b border-line", !available && "text-muted")}>
                        <td className="py-2 pr-3">
                          <strong>{p.cuotas} cuotas</strong> {p.interestFree && "sin interés"}
                        </td>
                        <td className="py-2 pr-3">{available ? arsCents(available.amount) : `Desde ${ars(p.minAmount)}`}</td>
                        <td className="py-2 pr-3">{available ? arsCents(available.total) : "—"}</td>
                        {/* CFT destacado, como exige la normativa */}
                        <td className="py-2 pr-3 text-base font-extrabold">{pct(p.cft)}</td>
                        <td className="py-2">{pct(p.tea)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted">
              CFT: Costo Financiero Total efectivo anual. TEA: Tasa Efectiva Anual. Cuotas sin interés con tarjetas de crédito bancarias a través de Mercado Pago.
              {/* [CONFIRMAR] bancos/tarjetas alcanzados según la configuración real de Mercado Pago */}
            </p>
          </div>
        )}

        {tab === "Débito" && (
          <div className="space-y-2">
            <p>
              Pagás en 1 pago de <strong>{ars(amount)}</strong> con tarjeta de débito o con dinero en tu cuenta de Mercado Pago.
            </p>
          </div>
        )}

        {tab === "Efectivo" && (
          <div className="space-y-2">
            <p>
              Pagás <strong>{ars(amount)}</strong> en efectivo en Rapipago o Pago Fácil con el cupón que te genera Mercado Pago. El pedido se despacha cuando se acredita el pago (puede
              tardar hasta 48 h hábiles).
            </p>
          </div>
        )}
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <p className="mb-2 text-xs font-semibold text-muted uppercase">Pago seguro procesado por Mercado Pago</p>
        <PaymentLogos />
      </div>
    </Modal>
  );
}
