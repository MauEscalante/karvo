/**
 * Eventos de e-commerce de GA4 vía dataLayer (Google Tag Manager).
 * Los scripts de GTM se cargan recién cuando la persona acepta las cookies (ver CookieBanner),
 * pero el dataLayer junta los eventos igual, así no se pierde nada si acepta después.
 *
 * Sugerencia: sumá Microsoft Clarity (gratis) para mapas de calor y grabaciones de sesión.
 */
import { config } from "@/data/config";
import type { Product } from "@/lib/types";

type EcommerceItem = {
  item_id: string;
  item_name: string;
  item_brand: string;
  item_category: string;
  item_variant?: string;
  price: number;
  quantity: number;
  discount?: number;
};

type Ecommerce = {
  currency?: "ARS";
  value?: number;
  items?: EcommerceItem[];
  transaction_id?: string;
  shipping?: number;
  payment_type?: string;
  [k: string]: unknown;
};

export type TrackEvent =
  | "view_item"
  | "view_item_list"
  | "select_item"
  | "add_to_cart"
  | "remove_from_cart"
  | "view_cart"
  | "begin_checkout"
  | "add_shipping_info"
  | "add_payment_info"
  | "purchase"
  | "quiz_complete"
  | "generate_lead";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function track(event: TrackEvent, ecommerce?: Ecommerce, extra?: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  if (ecommerce) window.dataLayer.push({ ecommerce: null }); // limpia el objeto anterior
  window.dataLayer.push({ event, ...(ecommerce ? { ecommerce: { currency: config.currency, ...ecommerce } } : {}), ...extra });
}

export function toItem(p: Product, quantity = 1, variant?: string): EcommerceItem {
  return {
    item_id: p.id,
    item_name: p.name,
    item_brand: config.brand,
    item_category: p.kind === "model" ? (p.situations[0] ?? "tapones") : p.kind,
    item_variant: variant,
    price: p.price,
    quantity,
    discount: p.compareAtPrice && p.compareAtPrice > p.price ? p.compareAtPrice - p.price : undefined,
  };
}

/** `purchase` una sola vez por pedido, aunque recarguen la página de gracias. */
export function trackPurchaseOnce(transactionId: string, ecommerce: Ecommerce): void {
  if (typeof window === "undefined") return;
  const key = `karvo-purchase-${transactionId}`;
  try {
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
  } catch {
    // sin sessionStorage: igual lo enviamos una vez en esta carga
  }
  track("purchase", { ...ecommerce, transaction_id: transactionId });
}
