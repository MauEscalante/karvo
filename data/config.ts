/**
 * Configuración comercial de Karvo.
 *
 * Todo lo que es una PROMESA al cliente (cuotas, % de transferencia, umbral de envío, garantía,
 * regalos) sale de acá: la tarjeta, la ficha, el carrito y el checkout leen estos valores, así que
 * cambiar una condición acá la cambia en toda la tienda a la vez.
 *
 * Los valores marcados [CONFIRMAR] son supuestos que hay que validar antes de publicar.
 */

export type InstallmentPlanConfig = {
  cuotas: number;
  /** Monto mínimo del total para ofrecer este plan. */
  minAmount: number;
  /** true = sin interés (la tienda absorbe el costo en Mercado Pago). */
  interestFree: boolean;
  /** Costo Financiero Total efectivo anual, en %. Obligatorio mostrarlo (Res. SCI 51-E/2017). */
  cft: number;
  /** Tasa Efectiva Anual, en %. */
  tea: number;
};

export type QuantityTier = { minItems: number; pct: number; label: string };

export type GiftRule = {
  id: string;
  /** Regalo al comprar este producto. */
  productSlug?: string;
  /** Regalo al superar este total (después del descuento por cantidad). */
  minSubtotal?: number;
  label: string;
  /** Producto que se entrega de regalo (para mostrar la miniatura). */
  giftProductId?: string;
};

export type Campaign = {
  active: boolean;
  name: string;
  /** Fecha REAL de fin de la promoción. El contador nunca se reinicia: cuenta hasta esta fecha. */
  endsAt: string;
  headline: string;
  badgeImage: string;
};

export type StoreConfig = {
  brand: string;
  claim: string;
  siteUrl: string;
  currency: "ARS";
  /** IVA incluido en los precios (para "Precio sin impuestos nacionales"). */
  vatRate: number;
  transferDiscountPct: number;
  freeShippingThreshold: number;
  installments: InstallmentPlanConfig[];
  quantityDiscounts: QuantityTier[];
  gifts: GiftRule[];
  warrantyDays: number;
  /** El aviso "Quedan N" aparece solo con stock real menor o igual a esto. */
  lowStockThreshold: number;
  /** Plazo de despacho que se promete en la home y en envíos. */
  dispatchText: string;
  /** Hora de corte de despacho (hora Argentina). */
  dispatchCutoffHour: number;
  campaign: Campaign;
  announcementMessages: string[];
  socialProof: {
    /** SOLO números reales. null = no se muestra el contador. */
    customers: number | null;
    reviewsCount: number | null;
    avgRating: number | null;
    /** Debajo de este número el contador no se muestra (un "+37 clientes" resta más de lo que suma). */
    minCustomersToShow: number;
  };
  media: {
    /** true mientras no estén las fotos reales en /public/products. Ver public/products/README.md */
    usePlaceholders: boolean;
  };
  contact: {
    whatsapp: string;
    whatsappDisplay: string;
    instagram: string;
    tiktok: string;
    email: string;
  };
  seller: {
    legalName: string;
    cuit: string;
    address: string;
  };
  bankTransfer: {
    alias: string;
    cbu: string;
    holder: string;
  };
};

export const config: StoreConfig = {
  brand: "Karvo",
  claim: "Tu vida, tu volumen",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  currency: "ARS",
  vatRate: 0.21,

  transferDiscountPct: 15,
  freeShippingThreshold: 40000,

  installments: [
    { cuotas: 3, minAmount: 0, interestFree: true, cft: 0, tea: 0 },
    // [CONFIRMAR] Se asume que las 6 cuotas también son sin interés (CFT 0 %). Si tienen
    // recargo, cargá interestFree: false con el CFT y la TEA reales: la UI deja de decir
    // "sin interés" y muestra el CFT destacado.
    { cuotas: 6, minAmount: 60000, interestFree: true, cft: 0, tea: 0 },
  ],

  // Aplican sobre la cantidad total de PARES de tapones (modelos) en el carrito.
  // No aplican a accesorios ni a packs (los packs ya tienen su precio propio).
  quantityDiscounts: [
    { minItems: 2, pct: 10, label: "LLEVÁ 2: 10% OFF" },
    { minItems: 3, pct: 15, label: "LLEVÁ 3: 15% OFF" },
    { minItems: 4, pct: 20, label: "LLEVÁ 4+: 20% OFF" },
  ],

  gifts: [
    {
      id: "almohadillas-sleep",
      productSlug: "karvo-sleep",
      label: "+1 SET DE ALMOHADILLAS DE REGALO",
      giftProductId: "almohadillas",
    },
    // Ejemplo de regalo por monto (desactivado hasta que se decida):
    // { id: "estuche-70k", minSubtotal: 70000, label: "+ ESTUCHE DE REGALO", giftProductId: "estuche" },
  ],

  warrantyDays: 30,
  lowStockThreshold: 10,
  dispatchText: "Despacho en 24–48 h",
  dispatchCutoffHour: 14, // [CONFIRMAR] hora de corte real del depósito

  campaign: {
    active: true,
    // Nombre propio de Karvo. "HOT SALE" es marca de la CACE: usarlo solo si Karvo está
    // inscripta en el evento oficial y en sus fechas.
    name: "FIN DE AÑO",
    endsAt: "2026-12-31T23:59:59-03:00",
    headline: "Hasta 20% OFF + 3 cuotas sin interés",
    badgeImage: "/campaign/badge.svg",
  },

  announcementMessages: [
    "ENVÍO GRATIS DESDE $40.000",
    "15% OFF CON TRANSFERENCIA",
    "3 CUOTAS SIN INTERÉS",
    "30 DÍAS DE GARANTÍA",
  ],

  socialProof: {
    customers: null, // REEMPLAZAR CON DATO REAL (ej. 1200 → "+1.200 clientes")
    reviewsCount: null, // REEMPLAZAR CON DATO REAL
    avgRating: null, // REEMPLAZAR CON DATO REAL
    minCustomersToShow: 500,
  },

  media: {
    usePlaceholders: true,
  },

  contact: {
    whatsapp: "5491100000000", // [CONFIRMAR] número real, formato internacional sin "+"
    whatsappDisplay: "+54 9 11 0000-0000", // [CONFIRMAR]
    instagram: "https://instagram.com/karvo", // [CONFIRMAR]
    tiktok: "https://tiktok.com/@karvo", // [CONFIRMAR]
    email: "hola@karvo.com.ar", // [CONFIRMAR]
  },

  seller: {
    legalName: "[CONFIRMAR] Razón social",
    cuit: "[CONFIRMAR] CUIT",
    address: "[CONFIRMAR] Domicilio legal",
  },

  bankTransfer: {
    alias: "[CONFIRMAR] KARVO.TIENDA",
    cbu: "[CONFIRMAR] 0000000000000000000000",
    holder: "[CONFIRMAR] Titular de la cuenta",
  },
};

/** ¿La campaña está vigente en este instante? Usar solo en el cliente (lee la hora actual). */
export function isCampaignLive(now: number, c: Campaign = config.campaign): boolean {
  return c.active && new Date(c.endsAt).getTime() > now;
}
