/**
 * Reseñas de clientes.
 *
 * ⚠️ SOLO reseñas reales. Nunca inventes reseñas "para arrancar", ni ocultes las negativas
 * (Ley 24.240 y DNU 274/2019). Mientras este array esté vacío, la tienda muestra un estado
 * vacío honesto ("Sé el primero en opinar") y NO publica estrellas ni AggregateRating.
 *
 * Cuando tengas volumen, conviene integrar una app de reseñas (Judge.me, Yotpo, etc.) o
 * cargarlas desde el sistema de pedidos para marcar la compra verificada.
 */
import { config } from "@/data/config";
import { demoReviews } from "@/data/demo-reviews";
import type { SituationSlug } from "@/lib/types";

export type Review = {
  id: string;
  productId: string;
  author: string;
  /** @usuario de Instagram/TikTok, si dio permiso para mostrarlo. */
  handle?: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title?: string;
  body: string;
  situation?: SituationSlug;
  date: string; // ISO
  verified: boolean;
  photos?: { src: string; alt: string }[];
  /** Para el muro de UGC de la home (con permiso explícito del cliente). */
  featuredInUgc?: boolean;
  reply?: string;
  /** Reseña de demostración (data/demo-reviews.ts): nunca va al JSON-LD. */
  demo?: boolean;
};

const realReviews: Review[] = [
  // REEMPLAZAR CON RESEÑAS REALES. Formato de ejemplo (NO descomentar con datos inventados):
  // {
  //   id: "r1",
  //   productId: "sleep",
  //   author: "Nombre real",
  //   rating: 5,
  //   body: "Texto real del cliente",
  //   situation: "dormir",
  //   date: "2027-01-10",
  //   verified: true,
  // },
];

/** Reales + (si config.demo.reviews está activo) las de demostración del trabajo universitario. */
export const reviews: Review[] = [...realReviews, ...(config.demo.reviews ? demoReviews : [])];

export function reviewsFor(productId: string): Review[] {
  return reviews.filter((r) => r.productId === productId);
}

export function ratingSummary(list: Review[]): { avg: number; count: number; dist: Record<1 | 2 | 3 | 4 | 5, number> } | null {
  if (list.length === 0) return null;
  const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<1 | 2 | 3 | 4 | 5, number>;
  let sum = 0;
  for (const r of list) {
    dist[r.rating]++;
    sum += r.rating;
  }
  return { avg: Math.round((sum / list.length) * 10) / 10, count: list.length, dist };
}
