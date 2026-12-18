/**
 * Lógica de precios de Karvo. Funciones puras: reciben la config, así se testean sin la tienda.
 *
 * Orden de cálculo (el mismo en tarjeta, ficha, carrito y checkout):
 *   subtotal (precio × cantidad)
 *   − descuento por cantidad (solo modelos de tapones)
 *   = total
 *   → con transferencia: total − 15 %
 *   → en cuotas: total / cuotas (redondeado hacia arriba al centavo)
 *   → envío gratis si total ≥ umbral
 */
import { config as defaultConfig, type GiftRule, type InstallmentPlanConfig, type QuantityTier, type StoreConfig } from "@/data/config";
import type { Product } from "@/lib/types";

export type PricingConfig = Pick<
  StoreConfig,
  "transferDiscountPct" | "freeShippingThreshold" | "installments" | "quantityDiscounts" | "gifts" | "vatRate"
>;

export type PricingProduct = Pick<Product, "id" | "slug" | "kind" | "price" | "compareAtPrice">;

export type PricingLine = {
  product: PricingProduct;
  qty: number;
  colorName?: string;
  key?: string;
};

// ─────────────────────────────── Precio unitario ───────────────────────────────

/**
 * % OFF contra el precio anterior. Redondea hacia ABAJO para no exagerar nunca el descuento.
 * Devuelve null cuando no hay descuento real: nunca "0% OFF" ni negativos.
 */
export function discountPct(price: number, compareAtPrice?: number | null): number | null {
  if (!compareAtPrice || !(price > 0) || compareAtPrice <= price) return null;
  // (diferencia × 100) / anterior: evita el error de coma flotante de (1 − p/c) × 100 (20 % daba 19 %).
  const pct = Math.floor(((compareAtPrice - price) * 100) / compareAtPrice);
  return pct >= 1 ? pct : null;
}

/** Ahorro en pesos contra el precio anterior, o null si no hay. */
export function savings(price: number, compareAtPrice?: number | null): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return compareAtPrice - price;
}

/** Precio pagando con transferencia (redondeado al peso). */
export function transferPrice(amount: number, cfg: PricingConfig = defaultConfig): number {
  return Math.round(amount * (1 - cfg.transferDiscountPct / 100));
}

/** Precio sin impuestos nacionales (IVA 21 %), con 2 decimales. Exigido por la Ley 27.743 / Res. SC. */
export function priceWithoutTaxes(amount: number, cfg: PricingConfig = defaultConfig): number {
  return Math.round((amount / (1 + cfg.vatRate)) * 100) / 100;
}

// ───────────────────────────────── Cuotas ─────────────────────────────────

/** Valor de cada cuota, redondeado hacia arriba al centavo: cuotas × valor ≥ precio, siempre. */
export function installmentAmount(amount: number, cuotas: number): number {
  const cents = Math.round(amount * 100);
  return Math.ceil(cents / cuotas) / 100;
}

export type InstallmentPlan = InstallmentPlanConfig & { amount: number; total: number };

/** Todos los planes disponibles para este monto, de menos a más cuotas. */
export function installmentPlans(amount: number, cfg: PricingConfig = defaultConfig): InstallmentPlan[] {
  if (!(amount > 0)) return [];
  return [...cfg.installments]
    .filter((p) => amount >= p.minAmount)
    .sort((a, b) => a.cuotas - b.cuotas)
    .map((p) => {
      const each = installmentAmount(amount, p.cuotas);
      return { ...p, amount: each, total: Math.round(each * p.cuotas * 100) / 100 };
    });
}

/** El plan sin interés con más cuotas (es el que se anuncia). Si no hay sin interés, null. */
export function bestInstallment(amount: number, cfg: PricingConfig = defaultConfig): InstallmentPlan | null {
  const free = installmentPlans(amount, cfg).filter((p) => p.interestFree);
  return free.length ? free[free.length - 1] : null;
}

// ─────────────────────────── Descuento por cantidad ───────────────────────────

/** Solo los modelos de tapones cuentan para los tramos (no accesorios ni packs). */
export function countsForQuantityDiscount(p: Pick<PricingProduct, "kind">): boolean {
  return p.kind === "model";
}

export function eligibleItemsCount(lines: PricingLine[]): number {
  return lines.reduce((n, l) => n + (countsForQuantityDiscount(l.product) ? l.qty : 0), 0);
}

/** Tramo vigente para esta cantidad de pares, o null si todavía no aplica ninguno. */
export function quantityDiscount(itemsCount: number, cfg: PricingConfig = defaultConfig): QuantityTier | null {
  const tiers = [...cfg.quantityDiscounts].sort((a, b) => b.minItems - a.minItems);
  return tiers.find((t) => itemsCount >= t.minItems) ?? null;
}

export type NextTier = { tier: QuantityTier; itemsNeeded: number; message: string };

/** El próximo tramo a desbloquear: "Sumá 1 par más y ahorrá 15%". null si ya está en el máximo. */
export function nextQuantityTier(itemsCount: number, cfg: PricingConfig = defaultConfig): NextTier | null {
  const tier = [...cfg.quantityDiscounts].sort((a, b) => a.minItems - b.minItems).find((t) => t.minItems > itemsCount);
  if (!tier) return null;
  const itemsNeeded = tier.minItems - itemsCount;
  const what = itemsNeeded === 1 ? "1 par más" : `${itemsNeeded} pares más`;
  return { tier, itemsNeeded, message: `Sumá ${what} y ahorrá ${tier.pct}%` };
}

/**
 * Total por llevar `qty` pares del mismo modelo, con la MISMA fórmula que cartTotals
 * (descuento redondeado sobre el subtotal), para que la ficha y el carrito den igual.
 */
export function quantityTotal(price: number, qty: number, cfg: PricingConfig = defaultConfig): { total: number; savings: number } {
  const subtotal = price * qty;
  const tier = quantityDiscount(qty, cfg);
  const savings = tier ? Math.round((subtotal * tier.pct) / 100) : 0;
  return { total: subtotal - savings, savings };
}

/** Precio unitario aproximado si se llevan `qty` pares (solo informativo; para totales usar quantityTotal). */
export function unitPriceForQty(price: number, qty: number, cfg: PricingConfig = defaultConfig): number {
  const tier = quantityDiscount(qty, cfg);
  return tier ? Math.round(price * (1 - tier.pct / 100)) : price;
}

// ─────────────────────────────── Envío gratis ───────────────────────────────

export type FreeShippingProgress = {
  threshold: number;
  remaining: number;
  /** 0 a 100 */
  pct: number;
  reached: boolean;
};

export function freeShippingProgress(amount: number, cfg: PricingConfig = defaultConfig): FreeShippingProgress {
  const threshold = cfg.freeShippingThreshold;
  const reached = amount >= threshold;
  return {
    threshold,
    remaining: reached ? 0 : Math.max(0, threshold - amount),
    pct: threshold > 0 ? Math.min(100, Math.max(0, (amount / threshold) * 100)) : 100,
    reached,
  };
}

// ───────────────────────────────── Regalos ─────────────────────────────────

/** Regalos que corresponden a este carrito (por producto, por monto o por cantidad de pares), sin duplicados. */
export function applicableGifts(lines: PricingLine[], total: number, cfg: PricingConfig = defaultConfig): GiftRule[] {
  const valid = lines.filter((l) => l.qty > 0);
  const slugs = new Set(valid.map((l) => l.product.slug));
  const items = eligibleItemsCount(valid);
  const out = new Map<string, GiftRule>();
  for (const g of cfg.gifts) {
    const byProduct = g.productSlug ? slugs.has(g.productSlug) : false;
    const byAmount = g.minSubtotal != null ? total >= g.minSubtotal : false;
    const byItems = g.minItems != null ? items >= g.minItems : false;
    if (byProduct || byAmount || byItems) out.set(g.id, g);
  }
  return [...out.values()];
}

/** Regalos que suma un pack de `qty` pares en la ficha (solo las reglas por cantidad de pares). */
export function packGifts(qty: number, cfg: PricingConfig = defaultConfig): GiftRule[] {
  return cfg.gifts.filter((g) => g.minItems != null && qty >= g.minItems);
}

// ──────────────────────────────── Packs de la ficha ────────────────────────────────

export type PackPricing = {
  qty: number;
  /** % del tramo aplicado, o 0. */
  pct: number;
  total: number;
  /** Precio por par (informativo, redondeado al peso). */
  unit: number;
  savings: number;
  transfer: number;
  installment: InstallmentPlan | null;
  totalWithoutTaxes: number;
  freeShipping: boolean;
  gifts: GiftRule[];
};

/** Todo lo que muestra una tarjeta de pack, con las mismas fórmulas que cartTotals (dan igual que el carrito). */
export function packPricing(price: number, qty: number, cfg: PricingConfig = defaultConfig): PackPricing {
  const { total, savings } = quantityTotal(price, qty, cfg);
  return {
    qty,
    pct: quantityDiscount(qty, cfg)?.pct ?? 0,
    total,
    unit: Math.round(total / qty),
    savings,
    transfer: transferPrice(total, cfg),
    installment: bestInstallment(total, cfg),
    totalWithoutTaxes: priceWithoutTaxes(total, cfg),
    freeShipping: total >= cfg.freeShippingThreshold,
    gifts: packGifts(qty, cfg),
  };
}

// ─────────────────────────────── Totales del carrito ───────────────────────────────

export type PricedLine = PricingLine & {
  unitPrice: number;
  lineTotal: number;
  /** Total al precio anterior (solo si hay tachado real). */
  compareAtLineTotal: number | null;
};

export type CartTotals = {
  lines: PricedLine[];
  /** Unidades totales (para el contador de la bolsa). */
  itemsCount: number;
  /** Pares que cuentan para el descuento por cantidad. */
  eligibleCount: number;
  subtotal: number;
  tier: QuantityTier | null;
  quantityDiscountAmount: number;
  nextTier: NextTier | null;
  total: number;
  transferTotal: number;
  transferSavings: number;
  totalWithoutTaxes: number;
  installment: InstallmentPlan | null;
  shipping: FreeShippingProgress;
  gifts: GiftRule[];
};

export function cartTotals(lines: PricingLine[], cfg: PricingConfig = defaultConfig): CartTotals {
  const valid = lines.filter((l) => l.qty > 0);
  const priced: PricedLine[] = valid.map((l) => ({
    ...l,
    unitPrice: l.product.price,
    lineTotal: l.product.price * l.qty,
    compareAtLineTotal: discountPct(l.product.price, l.product.compareAtPrice) ? l.product.compareAtPrice! * l.qty : null,
  }));

  const itemsCount = priced.reduce((n, l) => n + l.qty, 0);
  const eligibleCount = eligibleItemsCount(priced);
  const subtotal = priced.reduce((n, l) => n + l.lineTotal, 0);
  const eligibleSubtotal = priced.reduce((n, l) => n + (countsForQuantityDiscount(l.product) ? l.lineTotal : 0), 0);

  const tier = quantityDiscount(eligibleCount, cfg);
  const quantityDiscountAmount = tier ? Math.round((eligibleSubtotal * tier.pct) / 100) : 0;
  const total = subtotal - quantityDiscountAmount;
  const transferTotal = transferPrice(total, cfg);

  return {
    lines: priced,
    itemsCount,
    eligibleCount,
    subtotal,
    tier,
    quantityDiscountAmount,
    // Solo sugerimos sumar pares si ya hay al menos un modelo en el carrito.
    nextTier: eligibleCount > 0 ? nextQuantityTier(eligibleCount, cfg) : null,
    total,
    transferTotal,
    transferSavings: total - transferTotal,
    totalWithoutTaxes: priceWithoutTaxes(total, cfg),
    installment: bestInstallment(total, cfg),
    shipping: freeShippingProgress(total, cfg),
    gifts: applicableGifts(priced, total, cfg),
  };
}
