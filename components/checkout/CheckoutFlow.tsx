"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { Check, ChevronDown, CreditCard, Landmark, Loader2, Lock, Pencil } from "lucide-react";
import { config } from "@/data/config";
import { situationColor } from "@/data/situations";
import { toItem, track } from "@/lib/analytics";
import { useCart, useCartTotals } from "@/lib/cart-store";
import { ars, arsCents } from "@/lib/format";
import { useStorageValue, writeStorage } from "@/lib/hooks";
import type { Order, PaymentMethod, PaymentResult } from "@/lib/payments/types";
import { bestInstallment } from "@/lib/pricing";
import { CP_KEY, deliveryText, quoteShipping, ZONE_LABEL } from "@/lib/shipping";
import { CartSummary } from "@/components/cart/CartParts";
import { PaymentLogos, ProductImg, btn } from "@/components/ui/primitives";

const PROVINCES = [
  "Buenos Aires",
  "CABA",
  "Catamarca",
  "Chaco",
  "Chubut",
  "Córdoba",
  "Corrientes",
  "Entre Ríos",
  "Formosa",
  "Jujuy",
  "La Pampa",
  "La Rioja",
  "Mendoza",
  "Misiones",
  "Neuquén",
  "Río Negro",
  "Salta",
  "San Juan",
  "San Luis",
  "Santa Cruz",
  "Santa Fe",
  "Santiago del Estero",
  "Tierra del Fuego",
  "Tucumán",
];

type Step = 1 | 2 | 3;

type Contact = { email: string; firstName: string; lastName: string; phone: string; dni: string };
type Address = { street: string; floor: string; city: string; province: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateContact(c: Contact): Partial<Record<keyof Contact, string>> {
  const e: Partial<Record<keyof Contact, string>> = {};
  if (!EMAIL_RE.test(c.email)) e.email = "Revisá el email (ej. nombre@gmail.com).";
  if (!c.firstName.trim()) e.firstName = "Falta tu nombre.";
  if (!c.lastName.trim()) e.lastName = "Falta tu apellido.";
  if (c.phone.replace(/\D/g, "").length < 8) e.phone = "Revisá el teléfono (con código de área).";
  if (!/^\d{7,8}$/.test(c.dni.replace(/\./g, ""))) e.dni = "El DNI tiene 7 u 8 números.";
  return e;
}

function validateAddress(a: Address): Partial<Record<keyof Address, string>> {
  const e: Partial<Record<keyof Address, string>> = {};
  if (!/\d/.test(a.street)) e.street = "Falta el número de la calle.";
  if (!a.city.trim()) e.city = "Falta la localidad.";
  if (!a.province) e.province = "Elegí la provincia.";
  return e;
}

function Field({
  id,
  label,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label} {optional && <span className="font-normal text-muted">(opcional)</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1 text-sm text-sale">
          {error}
        </p>
      )}
    </div>
  );
}

const inputCls = "min-h-12 w-full rounded-btn border border-neutral-400 bg-white px-3 aria-[invalid=true]:border-sale";

export function CheckoutFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const hydrated = useCart((s) => s.hydrated);
  const clear = useCart((s) => s.clear);
  const { resolved, totals } = useCartTotals();
  const savedCp = useStorageValue(CP_KEY);

  const [step, setStep] = useState<Step>(1);
  const [contact, setContact] = useState<Contact>({ email: "", firstName: "", lastName: "", phone: "", dni: "" });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [cpTyped, setCpTyped] = useState<string | null>(null);
  const cp = cpTyped ?? savedCp ?? "";
  const [optionId, setOptionId] = useState<string | null>(null);
  const [address, setAddress] = useState<Address>({ street: "", floor: "", city: "", province: "" });
  const [payment, setPayment] = useState<PaymentMethod>("transfer");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(params.get("error") === "pago" ? "El pago no se completó. Podés intentarlo de nuevo o elegir otro medio." : null);
  const [showErrors, setShowErrors] = useState(false);

  // La cotización depende del total: se recalcula sola si cambia el carrito.
  const quote = useMemo(() => (cp ? quoteShipping(cp, totals.total, new Date()) : null), [cp, totals.total]);
  const option = quote?.options.find((o) => o.id === optionId) ?? null;
  const needsAddress = option?.type === "domicilio";

  const contactErrors = validateContact(contact);
  const addressErrors = needsAddress ? validateAddress(address) : {};
  const shippingCost = option ? option.cost : null;
  const grand = (payment === "transfer" ? totals.transferTotal : totals.total) + (shippingCost ?? 0);
  const plan = bestInstallment(totals.total + (shippingCost ?? 0));

  const err = (k: string, msg?: string) => ((touched[k] || showErrors) && msg ? msg : undefined);
  const blur = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }));

  if (!hydrated) return <p className="text-muted">Cargando tu bolsa…</p>;
  if (resolved.length === 0)
    return (
      <div className="rounded-xl bg-white p-8 text-center">
        <p className="font-display text-xl font-bold">Tu bolsa está vacía</p>
        <Link href="/productos" className={`${btn.primary} mt-4`}>
          Ver productos
        </Link>
      </div>
    );

  function next(from: Step) {
    if (from === 1 && Object.keys(contactErrors).length) {
      setShowErrors(true);
      return;
    }
    if (from === 2 && (!option || Object.keys(addressErrors).length)) {
      setShowErrors(true);
      return;
    }
    setShowErrors(false);
    if (from === 2 && option) track("add_shipping_info", { value: totals.total, shipping: option.cost, items: resolved.map((l) => toItem(l.product, l.qty, l.colorName)) });
    setStep((from + 1) as Step);
  }

  async function submit() {
    if (!option) return;
    setSubmitting(true);
    setSubmitError(null);
    track("add_payment_info", { value: grand, payment_type: payment, items: resolved.map((l) => toItem(l.product, l.qty, l.colorName)) });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: resolved.map((l) => ({ productId: l.product.id, colorName: l.colorName, qty: l.qty })),
          contact,
          shipping: { cp, optionId: option.id, address },
          payment,
        }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as PaymentResult & { order: Order };
      try {
        sessionStorage.setItem("karvo-last-order", JSON.stringify({ order: data.order, transfer: data.transfer, delivery: deliveryText(option.from, option.to, option.type === "domicilio" ? "Llega" : "Retirás") }));
      } catch {}
      writeStorage(CP_KEY, cp);
      clear();
      if (data.redirectUrl.startsWith(window.location.origin)) router.push(data.redirectUrl.replace(window.location.origin, ""));
      else window.location.href = data.redirectUrl;
    } catch {
      setSubmitError("No pudimos procesar el pedido. Tus datos quedaron cargados: probá de nuevo o escribinos por WhatsApp.");
      setSubmitting(false);
    }
  }

  const stepHeader = (n: Step, title: string, summary?: React.ReactNode) => (
    <div className="flex items-start justify-between gap-3">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold">
        <span className={clsx("grid size-7 place-items-center rounded-full text-sm", step > n ? "bg-ship text-white" : step === n ? "bg-black text-white" : "bg-line")}>
          {step > n ? <Check className="size-4" aria-hidden /> : n}
        </span>
        {title}
      </h2>
      {step > n && (
        <button type="button" onClick={() => setStep(n)} className="flex min-h-11 items-center gap-1 text-sm font-semibold underline">
          <Pencil className="size-3.5" aria-hidden /> Editar
        </button>
      )}
      {step > n && summary && <div className="sr-only">{summary}</div>}
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
      {/* Resumen: plegable en mobile con el total siempre visible */}
      <aside className="lg:order-2">
        <details className="group rounded-xl bg-white p-4 lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
            <span className="flex items-center gap-1">
              Ver resumen ({totals.itemsCount}) <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
            </span>
            <span className="text-lg font-extrabold">{ars(grand)}</span>
          </summary>
          <div className="mt-3">
            <OrderSummary resolved={resolved} totals={totals} shippingCost={shippingCost} transfer={payment === "transfer"} />
          </div>
        </details>
        <div className="hidden rounded-xl bg-white p-5 lg:sticky lg:top-6 lg:block">
          <h2 className="mb-3 font-display text-lg font-bold">Tu pedido</h2>
          <OrderSummary resolved={resolved} totals={totals} shippingCost={shippingCost} transfer={payment === "transfer"} />
        </div>
      </aside>

      <div className="space-y-4 lg:order-1">
        {/* 1. Contacto */}
        <section className="rounded-xl bg-white p-5" aria-labelledby="s1">
          <div id="s1">{stepHeader(1, "Contacto")}</div>
          {step > 1 && (
            <p className="mt-2 text-sm text-muted">
              {contact.firstName} {contact.lastName} · {contact.email} · {contact.phone}
            </p>
          )}
          {step === 1 && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <p className="text-sm text-muted sm:col-span-2">Comprás como invitado: no hace falta crear cuenta.</p>
              <div className="sm:col-span-2">
                <Field id="email" label="Email" error={err("email", contactErrors.email)}>
                  <input id="email" type="email" inputMode="email" autoComplete="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} onBlur={blur("email")} aria-invalid={Boolean(err("email", contactErrors.email))} aria-describedby="email-err" className={inputCls} />
                </Field>
              </div>
              <Field id="firstName" label="Nombre" error={err("firstName", contactErrors.firstName)}>
                <input id="firstName" autoComplete="given-name" value={contact.firstName} onChange={(e) => setContact({ ...contact, firstName: e.target.value })} onBlur={blur("firstName")} aria-invalid={Boolean(err("firstName", contactErrors.firstName))} className={inputCls} />
              </Field>
              <Field id="lastName" label="Apellido" error={err("lastName", contactErrors.lastName)}>
                <input id="lastName" autoComplete="family-name" value={contact.lastName} onChange={(e) => setContact({ ...contact, lastName: e.target.value })} onBlur={blur("lastName")} aria-invalid={Boolean(err("lastName", contactErrors.lastName))} className={inputCls} />
              </Field>
              <Field id="phone" label="Teléfono" error={err("phone", contactErrors.phone)}>
                <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="11 2345 6789" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} onBlur={blur("phone")} aria-invalid={Boolean(err("phone", contactErrors.phone))} className={inputCls} />
              </Field>
              <Field id="dni" label="DNI (para la factura y el envío)" error={err("dni", contactErrors.dni)}>
                <input id="dni" inputMode="numeric" autoComplete="off" value={contact.dni} onChange={(e) => setContact({ ...contact, dni: e.target.value })} onBlur={blur("dni")} aria-invalid={Boolean(err("dni", contactErrors.dni))} className={inputCls} />
              </Field>
              <button type="button" onClick={() => next(1)} className={`${btn.primary} sm:col-span-2`}>
                Continuar al envío
              </button>
            </div>
          )}
        </section>

        {/* 2. Envío */}
        <section className="rounded-xl bg-white p-5" aria-labelledby="s2">
          <div id="s2">{stepHeader(2, "Envío")}</div>
          {step > 2 && option && (
            <p className="mt-2 text-sm text-muted">
              {option.label} · {option.cost === 0 ? "Gratis" : ars(option.cost)} · CP {cp}
            </p>
          )}
          {step === 2 && (
            <div className="mt-4 space-y-4">
              <Field id="cp" label="Código postal">
                <input
                  id="cp"
                  autoComplete="postal-code"
                  placeholder="Ej: 1425 o C1425ABC"
                  value={cp}
                  maxLength={8}
                  onChange={(e) => {
                    setCpTyped(e.target.value);
                    setOptionId(null);
                  }}
                  className={inputCls}
                />
              </Field>
              {cp && !quote && <p className="text-sm text-sale">Revisá el código postal: son 4 números (ej. 1425) o el CPA (ej. C1425ABC).</p>}
              {quote && (
                <fieldset>
                  <legend className="mb-2 text-sm font-semibold">
                    Opciones para CP {quote.cp} · {ZONE_LABEL[quote.zone]}
                  </legend>
                  <div className="space-y-2">
                    {quote.options.map((o) => (
                      <label key={o.id} className={clsx("flex cursor-pointer items-start gap-3 rounded-lg border-2 p-3", optionId === o.id ? "border-black" : "border-line")}>
                        <input type="radio" name="shipping" checked={optionId === o.id} onChange={() => setOptionId(o.id)} className="mt-1 size-4 accent-black" />
                        <span className="flex-1">
                          <span className="block font-semibold">{o.label}</span>
                          <span className="block text-sm text-muted">{deliveryText(o.from, o.to, o.type === "domicilio" ? "Llega" : "Retirás")}</span>
                        </span>
                        <span className={clsx("font-bold", o.cost === 0 && "text-ship")}>{o.cost === 0 ? "Gratis" : ars(o.cost)}</span>
                      </label>
                    ))}
                  </div>
                  {showErrors && !option && <p className="mt-2 text-sm text-sale">Elegí una opción de envío.</p>}
                </fieldset>
              )}
              {needsAddress && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Field id="street" label="Calle y número" error={err("street", addressErrors.street)}>
                      <input id="street" autoComplete="address-line1" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} onBlur={blur("street")} aria-invalid={Boolean(err("street", addressErrors.street))} className={inputCls} />
                    </Field>
                  </div>
                  <Field id="floor" label="Piso / depto" optional>
                    <input id="floor" autoComplete="address-line2" value={address.floor} onChange={(e) => setAddress({ ...address, floor: e.target.value })} className={inputCls} />
                  </Field>
                  <Field id="city" label="Localidad" error={err("city", addressErrors.city)}>
                    <input id="city" autoComplete="address-level2" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} onBlur={blur("city")} aria-invalid={Boolean(err("city", addressErrors.city))} className={inputCls} />
                  </Field>
                  <Field id="province" label="Provincia" error={err("province", addressErrors.province)}>
                    <select id="province" autoComplete="address-level1" value={address.province} onChange={(e) => setAddress({ ...address, province: e.target.value })} onBlur={blur("province")} aria-invalid={Boolean(err("province", addressErrors.province))} className={inputCls}>
                      <option value="">Elegí una provincia</option>
                      {PROVINCES.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              )}
              <button type="button" onClick={() => next(2)} className={`${btn.primary} w-full`}>
                Continuar al pago
              </button>
            </div>
          )}
        </section>

        {/* 3. Pago */}
        <section className="rounded-xl bg-white p-5" aria-labelledby="s3">
          <div id="s3">{stepHeader(3, "Pago")}</div>
          {step === 3 && (
            <div className="mt-4 space-y-4">
              <fieldset className="space-y-2">
                <legend className="sr-only">Medio de pago</legend>
                <label className={clsx("flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4", payment === "transfer" ? "border-black" : "border-line")}>
                  <input type="radio" name="payment" checked={payment === "transfer"} onChange={() => setPayment("transfer")} className="mt-1 size-4 accent-black" />
                  <Landmark className="mt-0.5 size-5 shrink-0" aria-hidden />
                  <span className="flex-1">
                    <span className="block font-semibold">
                      Transferencia bancaria <span className="text-accent-ink">({config.transferDiscountPct}% OFF)</span>
                    </span>
                    <span className="block text-sm text-muted">Te mostramos el CBU/alias al confirmar. Tenés 48 h para transferir.</span>
                  </span>
                  <span className="text-right font-bold">{ars(totals.transferTotal + (shippingCost ?? 0))}</span>
                </label>
                <label className={clsx("flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4", payment === "mercadopago" ? "border-black" : "border-line")}>
                  <input type="radio" name="payment" checked={payment === "mercadopago"} onChange={() => setPayment("mercadopago")} className="mt-1 size-4 accent-black" />
                  <CreditCard className="mt-0.5 size-5 shrink-0" aria-hidden />
                  <span className="flex-1">
                    <span className="block font-semibold">Mercado Pago</span>
                    <span className="block text-sm text-muted">
                      Crédito{plan ? ` en ${plan.cuotas} cuotas sin interés de ${arsCents(plan.amount)}` : ""}, débito, dinero en cuenta o efectivo.
                    </span>
                  </span>
                  <span className="text-right font-bold">{ars(totals.total + (shippingCost ?? 0))}</span>
                </label>
              </fieldset>
              <PaymentLogos />
              {submitError && (
                <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-sale">
                  {submitError}
                </p>
              )}
              <button type="button" onClick={submit} disabled={submitting} className={`${btn.primary} w-full`}>
                {submitting ? (
                  <>
                    <Loader2 className="size-5 animate-spin" aria-hidden /> Procesando…
                  </>
                ) : (
                  <>
                    <Lock className="size-5" aria-hidden /> Pagar {ars(grand)}
                  </>
                )}
              </button>
              <p className="text-center text-xs text-muted">
                {payment === "mercadopago" ? "Te llevamos a Mercado Pago para pagar de forma segura." : "Al confirmar, te mostramos los datos para transferir."} Al comprar aceptás los{" "}
                <Link href="/terminos" className="underline">
                  términos y condiciones
                </Link>
                .
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function OrderSummary({
  resolved,
  totals,
  shippingCost,
  transfer,
}: {
  resolved: ReturnType<typeof useCartTotals>["resolved"];
  totals: ReturnType<typeof useCartTotals>["totals"];
  shippingCost: number | null;
  transfer: boolean;
}) {
  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {resolved.map((l) => {
          const img = (l.product.colors.find((c) => c.name === l.colorName) ?? l.product.colors[0]).images[0];
          return (
            <li key={l.key} className="flex items-center gap-3 text-sm">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-md" style={{ backgroundColor: situationColor(l.product.situations[0]).bg }}>
                <ProductImg src={img.src} alt="" fill sizes="56px" className="object-cover" />
                <span className="absolute -top-0 -right-0 grid size-5 place-items-center rounded-bl-md bg-black text-[11px] font-bold text-white">{l.qty}</span>
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{l.product.name}</span>
                {l.product.colors.length > 1 && <span className="text-muted">{l.colorName}</span>}
              </span>
              <span className="font-semibold">{ars(l.product.price * l.qty)}</span>
            </li>
          );
        })}
        {totals.gifts.map((g) => (
          <li key={g.id} className="flex justify-between text-sm">
            <span>🎁 {g.label.replace(/^\+\s?/, "")}</span>
            <span className="font-semibold text-ship">Gratis</span>
          </li>
        ))}
      </ul>
      <CartSummary totals={totals} shippingCost={shippingCost} payWithTransfer={transfer} />
      <p className="flex items-center gap-1.5 text-xs text-muted">
        <Lock className="size-3.5" aria-hidden /> Pago seguro procesado por Mercado Pago · {config.warrantyDays} días de garantía
      </p>
    </div>
  );
}
