import Link from "next/link";
import { Package, Lock, ShieldCheck, Undo2 } from "lucide-react";
import { config } from "@/data/config";
import { getProductById, models } from "@/data/products";
import { reviews, ratingSummary } from "@/data/reviews";
import { situations, getSituation } from "@/data/situations";
import { ars } from "@/lib/format";
import { transferPrice } from "@/lib/pricing";
import { ProductImg, SectionTitle, Stars, btn } from "@/components/ui/primitives";
import { VOICES_LABEL } from "@/components/product/ProductSections";
import { AnimatedCounter } from "./AnimatedCounter";

/** Tarjetas grandes por situación, con su color y los modelos recomendados. */
export function SituationGrid({ title = "¿Qué te trae por acá?" }: { title?: string }) {
  return (
    <section aria-labelledby="situations-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionTitle id="situations-title" title={title} subtitle="Elegí tu situación y te mostramos los tapones pensados para eso." />
        <Link href="/quiz" className={`${btn.outline} mb-5 md:mb-7`}>
          Ayudame a elegir
        </Link>
      </div>
      <ul className="snap-row -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-5 md:px-0">
        {situations.map((s) => (
          <li key={s.slug} className="w-[70%] shrink-0 sm:w-[40%] md:w-auto">
            <Link href={`/situacion/${s.slug}`} className="group block h-full overflow-hidden rounded-xl" style={{ backgroundColor: s.color, color: s.ink }}>
              <div className="relative aspect-[4/5]">
                <ProductImg src={s.image.src} alt={s.image.alt} fill sizes="(min-width: 768px) 20vw, 70vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
              </div>
              <div className="p-4">
                <h3 className="font-display text-xl font-bold">{s.name}</h3>
                <p className="mt-1 text-sm opacity-90">{s.cardText}</p>
                <p className="mt-3 text-xs font-bold tracking-wide uppercase">
                  {s.recommended
                    .map((id) => getProductById(id)?.name)
                    .filter(Boolean)
                    .join(" · ")}{" "}
                  →
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PacksBanner() {
  return (
    <section className="overflow-hidden rounded-2xl bg-black text-white">
      <div className="grid gap-6 p-6 md:grid-cols-[1fr_auto] md:items-center md:p-10">
        <div>
          <h2 className="font-display text-3xl font-bold uppercase md:text-4xl">Llevá más, pagá menos</h2>
          <p className="mt-2 text-white/85">Mezclá modelos: el descuento se aplica sobre todos los pares de tu bolsa.</p>
          <ul className="mt-5 grid max-w-lg gap-2" style={{ gridTemplateColumns: `repeat(${config.quantityDiscounts.length}, minmax(0, 1fr))` }}>
            {config.quantityDiscounts.map((t, i) => (
              <li key={t.minItems} className="rounded-lg bg-white/10 p-3 text-center">
                <span className="block text-sm">
                  {t.minItems}
                  {i === config.quantityDiscounts.length - 1 ? "+" : ""} pares
                </span>
                <span className="block font-display text-2xl font-bold text-sticker">{t.pct}% OFF</span>
              </li>
            ))}
          </ul>
        </div>
        <Link href="/ofertas" className={btn.primary}>
          Ver packs
        </Link>
      </div>
    </section>
  );
}

export function TrustStrip() {
  const items = [
    { icon: ShieldCheck, title: `${config.warrantyDays} días de garantía`, text: "Si no te sirven, te devolvemos la plata." },
    { icon: Package, title: config.dispatchText, text: "Envío a todo el país con seguimiento." },
    { icon: Lock, title: "Pago seguro", text: "Procesado por Mercado Pago." },
  ];
  return (
    <section aria-label="Por qué comprar en Karvo">
      <ul className="grid gap-3 sm:grid-cols-3">
        {items.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-start gap-3 rounded-xl bg-soft p-5">
            <Icon className="size-7 shrink-0 text-brand" aria-hidden />
            <div>
              <p className="font-bold">{title}</p>
              <p className="text-sm text-muted">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Prueba social: SOLO con datos reales. Mientras no haya clientes/reseñas suficientes,
 * se muestra la garantía (que sí es real) en lugar de números inventados.
 */
export function SocialProof() {
  const { customers, minCustomersToShow } = config.socialProof;
  const summary = ratingSummary(reviews);
  const ugc = reviews.filter((r) => r.featuredInUgc && r.photos?.length);
  const showCounter = customers !== null && customers >= minCustomersToShow;

  if (!showCounter && !summary) {
    return (
      <section className="rounded-2xl border-2 border-black p-6 text-center md:p-12" aria-labelledby="guarantee">
        <Undo2 className="mx-auto size-10 text-brand" aria-hidden />
        <h2 id="guarantee" className="mt-3 font-display text-3xl font-bold md:text-4xl">
          Probalos {config.warrantyDays} días
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-lg">Si no te sirven, te devolvemos la plata. Sin vueltas, sin letra chica.</p>
        <Link href="/garantia" className={`${btn.outline} mt-5`}>
          Cómo funciona la garantía
        </Link>
      </section>
    );
  }

  return (
    <section aria-labelledby="social-title">
      <div className="mb-6 text-center">
        {showCounter && (
          <p id="social-title" className="font-display text-4xl font-bold md:text-5xl">
            +<AnimatedCounter value={customers!} /> clientes <span className="text-muted">(y contando)</span>
          </p>
        )}
        {summary && (
          <div className="mt-2 flex justify-center">
            <Stars value={summary.avg} count={summary.count} size={18} />
          </div>
        )}
      </div>
      {ugc.length > 0 && (
        <ul className="snap-row -mx-4 flex gap-3 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:px-0">
          {ugc.map((r) => {
            const p = getProductById(r.productId);
            return (
              <li key={r.id} className="w-[70%] shrink-0 overflow-hidden rounded-xl bg-soft md:w-auto">
                <div className="relative aspect-[4/5]">
                  <ProductImg src={r.photos![0].src} alt={r.photos![0].alt} fill sizes="(min-width: 768px) 25vw, 70vw" className="object-cover" />
                </div>
                <div className="p-4">
                  <p className="text-[15px]">“{r.body}”</p>
                  <p className="mt-2 text-sm font-semibold">{r.handle ?? r.author}</p>
                  {p && (
                    <Link href={`/productos/${p.slug}`} className="mt-1 inline-block text-sm font-semibold text-accent-ink underline">
                      Ver {p.name}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function ProductNumbers() {
  const dbs = models.map((m) => m.noiseReductionDb).filter((n): n is number => n != null);
  const items = [
    ...(dbs.length ? [{ big: `${Math.max(...dbs)} dB`, small: "de reducción de ruido (máx.)" }] : []),
    { big: "4", small: "talles de almohadillas incluidos" },
    { big: "Reutilizables", small: "se lavan con agua y jabón" },
    { big: `${config.warrantyDays} días`, small: "de garantía" },
  ];
  return (
    <section aria-label="Karvo en números">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map((i) => (
          <li key={i.small} className="rounded-xl border border-line p-5 text-center">
            <p className="font-display text-3xl font-bold md:text-4xl">{i.big}</p>
            <p className="mt-1 text-sm text-muted">{i.small}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Tabla compacta modelos × atributos (home). La versión completa está en /comparar. */
export function CompareTableCompact() {
  return (
    <section aria-labelledby="compare-title">
      <SectionTitle id="compare-title" title="¿Cuál es para vos?" subtitle="Los 4 modelos, de un vistazo." />
      <div className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
        <table className="w-full min-w-[640px] text-left text-[15px]">
          <thead>
            <tr className="border-b-2 border-black text-sm">
              <th className="py-2 pr-3">Modelo</th>
              <th className="py-2 pr-3">Ideal para</th>
              <th className="py-2 pr-3">Reducción</th>
              <th className="py-2 pr-3">¿Deja pasar voces?</th>
              <th className="py-2 pr-3">¿Dormir de costado?</th>
              <th className="py-2">Con transferencia</th>
            </tr>
          </thead>
          <tbody>
            {models.map((m) => (
              <tr key={m.id} className="border-b border-line">
                <th scope="row" className="py-3 pr-3">
                  <Link href={`/productos/${m.slug}`} className="font-bold hover:underline">
                    {m.name}
                  </Link>
                </th>
                <td className="py-3 pr-3">{m.situations.map((s) => getSituation(s)?.name).join(" · ")}</td>
                <td className="py-3 pr-3">{m.noiseReductionDb != null ? `${m.noiseReductionDb} dB` : "—"}</td>
                <td className="py-3 pr-3">{VOICES_LABEL[m.attrs.letsVoicesThrough]}</td>
                <td className="py-3 pr-3">{m.attrs.sideSleeperFriendly ? "Sí" : "No"}</td>
                <td className="py-3 font-bold text-accent-ink">{ars(transferPrice(m.price))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link href="/comparar" className={`${btn.outline} mt-4`}>
        Comparar en detalle
      </Link>
    </section>
  );
}

export function InstagramBlock() {
  return (
    <section className="rounded-2xl bg-soft p-6 text-center md:p-10">
      <h2 className="font-display text-2xl font-bold">Seguinos en Instagram</h2>
      <p className="mt-1 text-muted">Tips para dormir mejor, lanzamientos y fotos de la comunidad Karvo.</p>
      <a href={config.contact.instagram} target="_blank" rel="noopener noreferrer" className={`${btn.dark} mt-4`}>
        Ir a Instagram
      </a>
    </section>
  );
}
