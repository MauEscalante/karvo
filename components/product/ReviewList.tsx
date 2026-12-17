"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { BadgeCheck, Star } from "lucide-react";
import { situations } from "@/data/situations";
import { ratingSummary, type Review } from "@/data/reviews";
import { rating as fmtRating } from "@/lib/format";
import { track } from "@/lib/analytics";
import { Modal } from "@/components/ui/Modal";
import { ProductImg, Stars, btn } from "@/components/ui/primitives";

type Sort = "recientes" | "mejor" | "peor" | "fotos";

/**
 * Reseñas: resumen, distribución clickeable, fotos de clientes, filtro por situación y orden.
 * Se muestran TODAS (también las negativas). Sin reseñas: estado vacío honesto.
 */
export function ReviewList({ reviews, productName }: { reviews: Review[]; productName: string }) {
  const [stars, setStars] = useState<number | null>(null);
  const [situation, setSituation] = useState<string>("");
  const [sort, setSort] = useState<Sort>("recientes");
  const [writing, setWriting] = useState(false);
  const summary = ratingSummary(reviews);

  const list = useMemo(() => {
    let l = reviews.filter((r) => (stars ? r.rating === stars : true) && (situation ? r.situation === situation : true));
    if (sort === "fotos") l = l.filter((r) => r.photos?.length);
    return [...l].sort((a, b) =>
      sort === "mejor" ? b.rating - a.rating : sort === "peor" ? a.rating - b.rating : b.date.localeCompare(a.date),
    );
  }, [reviews, stars, situation, sort]);

  const photos = reviews.flatMap((r) => r.photos ?? []);

  return (
    <section id="resenas" aria-labelledby="reviews-title" className="scroll-mt-28">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h2 id="reviews-title" className="font-display text-2xl font-bold md:text-3xl">
          Reseñas
        </h2>
        <button type="button" onClick={() => setWriting(true)} className={btn.outline}>
          Escribir una reseña
        </button>
      </div>

      {!summary ? (
        <div className="rounded-lg bg-soft p-6 text-center">
          <p className="font-display text-lg font-bold">Todavía no hay reseñas de {productName}.</p>
          <p className="mt-1 text-muted">¿Ya los probaste? Contanos cómo te fue: sé el primero en opinar.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-[260px_1fr]">
            <div>
              <p className="font-display text-5xl font-bold">{fmtRating(summary.avg)}</p>
              <Stars value={summary.avg} count={summary.count} />
              <ul className="mt-4 space-y-1.5" aria-label="Filtrar por estrellas">
                {([5, 4, 3, 2, 1] as const).map((n) => {
                  const c = summary.dist[n];
                  const w = summary.count ? (c / summary.count) * 100 : 0;
                  return (
                    <li key={n}>
                      <button
                        type="button"
                        onClick={() => setStars(stars === n ? null : n)}
                        aria-pressed={stars === n}
                        className={clsx("flex w-full items-center gap-2 rounded px-1 py-1 text-sm hover:bg-soft", stars === n && "bg-soft font-bold")}
                      >
                        <span className="w-8">{n} ★</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                          <span className="block h-full bg-black" style={{ width: `${w}%` }} />
                        </span>
                        <span className="w-8 text-right text-muted">{c}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              {photos.length > 0 && (
                <ul className="snap-row mb-4 flex gap-2 overflow-x-auto" aria-label="Fotos de clientes">
                  {photos.map((ph) => (
                    <li key={ph.src} className="relative size-24 shrink-0 overflow-hidden rounded-md">
                      <ProductImg src={ph.src} alt={ph.alt} fill sizes="96px" className="object-cover" />
                    </li>
                  ))}
                </ul>
              )}
              <div className="mb-4 flex flex-wrap gap-2">
                <label className="text-sm">
                  <span className="sr-only">Filtrar por situación</span>
                  <select value={situation} onChange={(e) => setSituation(e.target.value)} className="min-h-11 rounded-btn border border-line px-3">
                    <option value="">Todas las situaciones</option>
                    {situations.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  <span className="sr-only">Ordenar</span>
                  <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="min-h-11 rounded-btn border border-line px-3">
                    <option value="recientes">Más recientes</option>
                    <option value="mejor">Mejor calificación</option>
                    <option value="peor">Peor calificación</option>
                    <option value="fotos">Con fotos</option>
                  </select>
                </label>
              </div>
              <ul className="divide-y divide-line">
                {list.map((r) => (
                  <li key={r.id} className="py-4">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex" aria-label={`${r.rating} de 5 estrellas`}>
                        {[1, 2, 3, 4, 5].map((i) => (
                          <Star key={i} className={clsx("size-4", i <= r.rating ? "fill-black" : "text-black/30")} aria-hidden />
                        ))}
                      </span>
                      <span className="text-sm font-semibold">{r.author}</span>
                      {r.verified && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-ship">
                          <BadgeCheck className="size-3.5" aria-hidden /> Compra verificada
                        </span>
                      )}
                    </div>
                    {r.title && <p className="mt-1 font-semibold">{r.title}</p>}
                    <p className="mt-1 text-[15px]">{r.body}</p>
                    {r.reply && <p className="mt-2 rounded-md bg-soft p-3 text-sm"><strong>Respuesta de Karvo:</strong> {r.reply}</p>}
                  </li>
                ))}
                {list.length === 0 && <li className="py-4 text-muted">No hay reseñas con esos filtros.</li>}
              </ul>
            </div>
          </div>
        </>
      )}

      <ReviewForm open={writing} onClose={() => setWriting(false)} productName={productName} />
    </section>
  );
}

function ReviewForm({ open, onClose, productName }: { open: boolean; onClose: () => void; productName: string }) {
  const [sent, setSent] = useState(false);
  const [value, setValue] = useState(0);
  return (
    <Modal open={open} onClose={onClose} title={`Tu reseña de ${productName}`}>
      {sent ? (
        <p role="status">¡Gracias! Vamos a publicar tu reseña después de verificar la compra. No filtramos opiniones por ser negativas: solo spam o datos personales.</p>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            // TODO: enviar a la app de reseñas / API propia, vinculada al número de pedido.
            track("generate_lead", undefined, { lead_type: "review", product: productName });
            setSent(true);
          }}
        >
          <fieldset>
            <legend className="mb-1 text-sm font-semibold">Calificación</legend>
            <div className="flex gap-1" role="radiogroup" aria-label="Calificación">
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className="grid size-11 cursor-pointer place-items-center">
                  <input type="radio" name="rating" value={n} required className="peer sr-only" onChange={() => setValue(n)} />
                  <Star className={clsx("size-7 peer-focus-visible:outline-2", n <= value ? "fill-black" : "text-black/40")} aria-hidden />
                  <span className="sr-only">{n} estrellas</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="rv-name" className="mb-1 block text-sm font-semibold">Nombre</label>
            <input id="rv-name" required autoComplete="given-name" className="min-h-11 w-full rounded-btn border border-neutral-400 px-3" />
          </div>
          <div>
            <label htmlFor="rv-order" className="mb-1 block text-sm font-semibold">Número de pedido (para verificar la compra)</label>
            <input id="rv-order" inputMode="numeric" className="min-h-11 w-full rounded-btn border border-neutral-400 px-3" />
          </div>
          <div>
            <label htmlFor="rv-body" className="mb-1 block text-sm font-semibold">Tu opinión</label>
            <textarea id="rv-body" required rows={4} className="w-full rounded-btn border border-neutral-400 px-3 py-2" />
          </div>
          <div>
            <label htmlFor="rv-photo" className="mb-1 block text-sm font-semibold">Foto (opcional)</label>
            <input id="rv-photo" type="file" accept="image/*" className="text-sm" />
          </div>
          <button type="submit" className={`${btn.primary} w-full`}>
            Enviar reseña
          </button>
        </form>
      )}
    </Modal>
  );
}
