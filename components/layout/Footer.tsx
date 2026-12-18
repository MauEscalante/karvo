import Link from "next/link";
import { CreditCard, MessageCircle, Package, Percent, ShieldCheck } from "lucide-react";
import { config } from "@/data/config";
import { brandLinks, helpLinks, legalLinks, shopLinks } from "@/data/navigation";
import { situations } from "@/data/situations";
import { PaymentLogos } from "@/components/ui/primitives";
import { Newsletter } from "./Newsletter";

export function BenefitsRow({ className = "" }: { className?: string }) {
  const items = [
    { icon: ShieldCheck, text: `${config.warrantyDays} días de garantía` },
    { icon: Package, text: "Envío a todo el país" },
    { icon: CreditCard, text: `${config.installments[0].cuotas} cuotas sin interés` },
    { icon: Percent, text: `${config.transferDiscountPct}% OFF con transferencia` },
    { icon: MessageCircle, text: "Atención por WhatsApp" },
  ];
  return (
    <ul className={`grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 ${className}`}>
      {items.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-center gap-2 text-sm font-semibold">
          <Icon className="size-6 shrink-0 text-brand" aria-hidden />
          {text}
        </li>
      ))}
    </ul>
  );
}

export function Footer() {
  const col = "space-y-2 text-sm";
  return (
    <footer className="mt-auto bg-black text-white">
      <div className="border-b border-white/15">
        <div className="mx-auto max-w-7xl px-4 py-6 md:px-6">
          <BenefitsRow />
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 md:px-6 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div className="space-y-5">
          <p className="font-display text-3xl font-bold">
            KARVO<span className="text-brand">.</span>
          </p>
          <p className="text-white/80">{config.claim}</p>
          <Newsletter dark />
        </div>

        <nav aria-label="Comprar">
          <h2 className="mb-3 font-bold">Comprar</h2>
          <ul className={col}>
            {situations.map((s) => (
              <li key={s.slug}>
                <Link href={`/situacion/${s.slug}`} className="text-white/80 hover:text-white hover:underline">
                  {s.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/ofertas" className="text-white/80 hover:text-white hover:underline">
                Packs y ofertas
              </Link>
            </li>
            <li>
              <Link href="/quiz" className="text-white/80 hover:text-white hover:underline">
                Encontrá tus tapones
              </Link>
            </li>
            {shopLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/80 hover:text-white hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Ayuda">
          <h2 className="mb-3 font-bold">Ayuda</h2>
          <ul className={col}>
            {helpLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/80 hover:text-white hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <nav aria-label="Karvo">
            <h2 className="mb-3 font-bold">Karvo</h2>
            <ul className={col}>
              {brandLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-white/80 hover:text-white hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <h2 className="mt-6 mb-3 font-bold">Seguinos</h2>
          <ul className="flex gap-3 text-sm">
            <li>
              <a href={config.contact.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline">
                Instagram
              </a>
            </li>
            <li>
              <a href={config.contact.tiktok} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline">
                TikTok
              </a>
            </li>
            <li>
              <a href={`mailto:${config.contact.email}`} className="inline-flex min-h-11 items-center underline">
                Email
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:grid-cols-2 md:px-6">
          <div>
            <p className="mb-2 text-xs font-bold tracking-widest text-white/70 uppercase">Medios de pago</p>
            <PaymentLogos />
          </div>
          <div>
            <p className="mb-2 text-xs font-bold tracking-widest text-white/70 uppercase">Medios de envío</p>
            <PaymentLogos items={["Correo Argentino", "Andreani", "Retiro en sucursal"]} label="Medios de envío" />
          </div>
        </div>
      </div>

      {/* Legales Argentina */}
      <div className="border-t border-white/15 bg-neutral-950">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-xs text-white/80 md:flex-row md:items-center md:justify-between md:px-6">
          <div className="space-y-1">
            <p>
              {config.seller.legalName} · CUIT {config.seller.cuit} · {config.seller.address}
            </p>
            <p>Los precios incluyen IVA. © Karvo. Todos los derechos reservados.</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {legalLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="underline">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <a href="https://www.argentina.gob.ar/produccion/defensadelconsumidor/formulario" target="_blank" rel="noopener noreferrer" className="underline">
                  Defensa de las y los Consumidores. Para reclamos ingresá acá
                </a>
              </li>
            </ul>
          </div>
          <Link href="/arrepentimiento" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-btn border-2 border-white px-4 text-sm font-bold text-white hover:bg-white hover:text-black">
            Botón de arrepentimiento
          </Link>
        </div>
      </div>
    </footer>
  );
}
