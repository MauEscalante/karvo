"use client";

import { useId, useState } from "react";
import { MapPin, Store, Truck } from "lucide-react";
import { ars } from "@/lib/format";
import { useStorageValue, writeStorage } from "@/lib/hooks";
import { CP_KEY, deliveryText, quoteShipping, ZONE_LABEL, type ShippingOption } from "@/lib/shipping";

/**
 * Calculador de envío por código postal (mock). Acepta 4 dígitos (1425) o CPA (C1425ABC).
 * Recuerda el CP para el carrito y el checkout.
 */
export function ShippingCalculator({ amount }: { amount: number }) {
  const id = useId();
  const saved = useStorageValue(CP_KEY);
  const [typed, setCp] = useState<string | null>(null);
  const cp = typed ?? saved ?? "";
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReturnType<typeof quoteShipping>>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = quoteShipping(cp, amount, new Date());
    if (!q) {
      setError("Revisá el código postal: son 4 números (ej. 1425) o el CPA (ej. C1425ABC).");
      setResult(null);
      return;
    }
    setError(null);
    setResult(q);
    writeStorage(CP_KEY, cp.trim().toUpperCase());
  }

  return (
    <div className="rounded-lg border border-line p-4">
      <form onSubmit={submit} noValidate>
        <label htmlFor={`${id}-cp`} className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
          <Truck className="size-4" aria-hidden /> Calculá el envío
        </label>
        <div className="flex gap-2">
          <input
            id={`${id}-cp`}
            name="postal-code"
            type="text"
            inputMode="text"
            autoComplete="postal-code"
            placeholder="Tu código postal"
            value={cp}
            onChange={(e) => setCp(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-err` : undefined}
            className="min-h-11 w-full min-w-0 rounded-btn border border-neutral-400 px-3"
            maxLength={8}
          />
          <button type="submit" className="min-h-11 shrink-0 rounded-btn bg-black px-4 text-sm font-bold text-white">
            Calcular
          </button>
        </div>
        <a href="https://www.correoargentino.com.ar/formularios/cpa" target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-xs text-muted underline">
          No sé mi código postal
        </a>
        {error && (
          <p id={`${id}-err`} className="mt-1 text-sm text-sale" role="alert">
            {error}
          </p>
        )}
      </form>

      {result && (
        <div className="mt-3" aria-live="polite">
          <p className="mb-2 flex items-center gap-1 text-xs text-muted">
            <MapPin className="size-3.5" aria-hidden /> CP {result.cp} · {ZONE_LABEL[result.zone]}
          </p>
          <ul className="divide-y divide-line text-sm">
            {result.options.map((o) => (
              <OptionRow key={o.id} o={o} />
            ))}
          </ul>
          <p className="mt-2 text-[11px] text-muted">Fechas estimadas según días hábiles y feriados. Costos y plazos de referencia [CONFIRMAR].</p>
        </div>
      )}
    </div>
  );
}

function OptionRow({ o }: { o: ShippingOption }) {
  const Icon = o.type === "domicilio" ? Truck : Store;
  return (
    <li className="flex items-start justify-between gap-3 py-2">
      <div className="flex gap-2">
        <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
        <div>
          <p className="font-semibold">{o.label}</p>
          <p className="text-muted">{deliveryText(o.from, o.to, o.type === "domicilio" ? "Llega" : "Retirás")}</p>
        </div>
      </div>
      <span className={o.cost === 0 ? "font-bold text-ship" : "font-bold"}>{o.cost === 0 ? "Gratis" : ars(o.cost)}</span>
    </li>
  );
}
