import { describe, expect, it } from "vitest";
import { config } from "@/data/config";
import { ars, arsCents } from "@/lib/format";
import {
  applicableGifts,
  bestInstallment,
  cartTotals,
  discountPct,
  freeShippingProgress,
  installmentAmount,
  installmentPlans,
  nextQuantityTier,
  packPricing,
  priceWithoutTaxes,
  quantityDiscount,
  quantityTotal,
  transferPrice,
  unitPriceForQty,
  type PricingConfig,
  type PricingProduct,
} from "@/lib/pricing";

const cfg: PricingConfig = {
  transferDiscountPct: 15,
  freeShippingThreshold: 40000,
  vatRate: 0.21,
  installments: [
    { cuotas: 3, minAmount: 0, interestFree: true, cft: 0, tea: 0 },
    { cuotas: 6, minAmount: 60000, interestFree: true, cft: 0, tea: 0 },
  ],
  quantityDiscounts: [
    { minItems: 2, pct: 10, label: "LLEVÁ 2: 10% OFF" },
    { minItems: 3, pct: 15, label: "LLEVÁ 3: 15% OFF" },
    { minItems: 4, pct: 20, label: "LLEVÁ 4+: 20% OFF" },
  ],
  gifts: [
    { id: "g-sleep", productSlug: "karvo-sleep", label: "+1 SET DE ALMOHADILLAS DE REGALO" },
    { id: "g-70k", minSubtotal: 70000, label: "+ ESTUCHE" },
  ],
};

const sleep: PricingProduct = { id: "sleep", slug: "karvo-sleep", kind: "model", price: 24990, compareAtPrice: 29990 };
const focus: PricingProduct = { id: "focus", slug: "karvo-focus", kind: "model", price: 26990 };
const tips: PricingProduct = { id: "almohadillas", slug: "almohadillas", kind: "accessory", price: 6990 };
const pack: PricingProduct = { id: "pack", slug: "pack-pareja", kind: "pack", price: 41990, compareAtPrice: 49980 };

describe("formato ARS", () => {
  it("sin decimales con punto de miles", () => {
    expect(ars(24990)).toBe("$24.990");
    expect(ars(1200000)).toBe("$1.200.000");
  });
  it("cuotas con decimales y coma", () => {
    expect(arsCents(8330)).toBe("$8.330,00");
    expect(arsCents(20652.89)).toBe("$20.652,89");
  });
});

describe("discountPct", () => {
  it("calcula el % y redondea hacia abajo (nunca exagera)", () => {
    expect(discountPct(24990, 29990)).toBe(16); // 16,67 % → 16
    expect(discountPct(80, 100)).toBe(20);
  });
  it("devuelve null sin precio anterior, con precio anterior igual o menor, o con precio inválido", () => {
    expect(discountPct(24990)).toBeNull();
    expect(discountPct(24990, 24990)).toBeNull();
    expect(discountPct(24990, 20000)).toBeNull();
    expect(discountPct(0, 1000)).toBeNull();
  });
  it("nunca devuelve 0 % (descuentos menores a 1 %)", () => {
    expect(discountPct(9950, 10000)).toBeNull();
  });
});

describe("transferencia, impuestos y cuotas", () => {
  it("precio con transferencia redondeado al peso", () => {
    expect(transferPrice(24990, cfg)).toBe(21242); // 21.241,50 → 21.242
    expect(transferPrice(40000, cfg)).toBe(34000);
  });
  it("precio sin impuestos = precio / 1,21", () => {
    expect(priceWithoutTaxes(24990, cfg)).toBe(20652.89);
  });
  it("24.990 en 3 cuotas = 8.330,00", () => {
    expect(installmentAmount(24990, 3)).toBe(8330);
  });
  it("redondea la cuota hacia arriba: cuotas × valor ≥ precio", () => {
    const each = installmentAmount(26990, 3); // 8996,666…
    expect(each).toBe(8996.67);
    expect(each * 3).toBeGreaterThanOrEqual(26990);
  });
  it("6 cuotas solo desde $60.000", () => {
    expect(installmentPlans(59999, cfg).map((p) => p.cuotas)).toEqual([3]);
    expect(installmentPlans(60000, cfg).map((p) => p.cuotas)).toEqual([3, 6]);
    expect(bestInstallment(59999, cfg)?.cuotas).toBe(3);
    expect(bestInstallment(60000, cfg)?.cuotas).toBe(6);
  });
  it("sin monto no hay cuotas", () => {
    expect(installmentPlans(0, cfg)).toEqual([]);
    expect(bestInstallment(0, cfg)).toBeNull();
  });
  it("no anuncia como 'mejor' un plan con interés", () => {
    const withInterest: PricingConfig = {
      ...cfg,
      installments: [
        { cuotas: 3, minAmount: 0, interestFree: true, cft: 0, tea: 0 },
        { cuotas: 12, minAmount: 0, interestFree: false, cft: 120, tea: 90 },
      ],
    };
    expect(bestInstallment(50000, withInterest)?.cuotas).toBe(3);
  });
});

describe("descuento por cantidad", () => {
  it("tramos según la cantidad de pares", () => {
    expect(quantityDiscount(1, cfg)).toBeNull();
    expect(quantityDiscount(2, cfg)?.pct).toBe(10);
    expect(quantityDiscount(3, cfg)?.pct).toBe(15);
    expect(quantityDiscount(4, cfg)?.pct).toBe(20);
    expect(quantityDiscount(7, cfg)?.pct).toBe(20);
  });
  it("próximo tramo con el mensaje para el carrito", () => {
    expect(nextQuantityTier(0, cfg)?.message).toBe("Sumá 2 pares más y ahorrá 10%");
    expect(nextQuantityTier(1, cfg)?.message).toBe("Sumá 1 par más y ahorrá 10%");
    expect(nextQuantityTier(2, cfg)?.message).toBe("Sumá 1 par más y ahorrá 15%");
    expect(nextQuantityTier(3, cfg)?.message).toBe("Sumá 1 par más y ahorrá 20%");
    expect(nextQuantityTier(4, cfg)).toBeNull();
  });
  it("el total por cantidad de la ficha es idéntico al del carrito", () => {
    for (let q = 1; q <= 7; q++) {
      expect(quantityTotal(24990, q, cfg).total).toBe(cartTotals([{ product: sleep, qty: q }], cfg).total);
      expect(quantityTotal(26990, q, cfg).total).toBe(cartTotals([{ product: focus, qty: q }], cfg).total);
    }
    expect(quantityTotal(24990, 3, cfg)).toEqual({ total: 63724, savings: 11246 });
  });
  it("precio unitario por cantidad para la tabla de la ficha", () => {
    expect(unitPriceForQty(24990, 1, cfg)).toBe(24990);
    expect(unitPriceForQty(24990, 2, cfg)).toBe(22491);
    expect(unitPriceForQty(24990, 4, cfg)).toBe(19992);
  });
});

describe("envío gratis", () => {
  it("calcula cuánto falta", () => {
    const p = freeShippingProgress(32000, cfg);
    expect(p.remaining).toBe(8000);
    expect(p.reached).toBe(false);
    expect(p.pct).toBe(80);
  });
  it("justo en el umbral ya es gratis", () => {
    const p = freeShippingProgress(40000, cfg);
    expect(p.reached).toBe(true);
    expect(p.remaining).toBe(0);
    expect(p.pct).toBe(100);
  });
});

describe("regalos", () => {
  it("por producto", () => {
    expect(applicableGifts([{ product: sleep, qty: 1 }], 24990, cfg).map((g) => g.id)).toEqual(["g-sleep"]);
    expect(applicableGifts([{ product: focus, qty: 1 }], 26990, cfg)).toEqual([]);
  });
  it("por monto y sin duplicados", () => {
    const gifts = applicableGifts(
      [
        { product: sleep, qty: 2 },
        { product: sleep, qty: 1, colorName: "Rosa" },
      ],
      70000,
      cfg,
    );
    expect(gifts.map((g) => g.id)).toEqual(["g-sleep", "g-70k"]);
  });
  it("una línea con cantidad 0 no da regalo", () => {
    expect(applicableGifts([{ product: sleep, qty: 0 }], 0, cfg)).toEqual([]);
  });
});

describe("cartTotals", () => {
  it("1 par: sin descuento por cantidad, sugiere el siguiente tramo", () => {
    const t = cartTotals([{ product: sleep, qty: 1 }], cfg);
    expect(t.subtotal).toBe(24990);
    expect(t.quantityDiscountAmount).toBe(0);
    expect(t.total).toBe(24990);
    expect(t.transferTotal).toBe(21242);
    expect(t.installment?.amount).toBe(8330);
    expect(t.nextTier?.message).toBe("Sumá 1 par más y ahorrá 10%");
    expect(t.shipping.remaining).toBe(15010);
    expect(t.lines[0].compareAtLineTotal).toBe(29990);
  });

  it("2 pares de modelos distintos: 10 % sobre los modelos, transferencia sobre el total con descuento", () => {
    const t = cartTotals(
      [
        { product: sleep, qty: 1 },
        { product: focus, qty: 1 },
      ],
      cfg,
    );
    expect(t.eligibleCount).toBe(2);
    expect(t.subtotal).toBe(51980);
    expect(t.quantityDiscountAmount).toBe(5198);
    expect(t.total).toBe(46782);
    expect(t.transferTotal).toBe(Math.round(46782 * 0.85));
    expect(t.shipping.reached).toBe(true);
  });

  it("los accesorios y packs no cuentan para el tramo ni reciben el descuento", () => {
    const t = cartTotals(
      [
        { product: sleep, qty: 1 },
        { product: tips, qty: 3 },
        { product: pack, qty: 1 },
      ],
      cfg,
    );
    expect(t.itemsCount).toBe(5);
    expect(t.eligibleCount).toBe(1);
    expect(t.tier).toBeNull();
    expect(t.quantityDiscountAmount).toBe(0);
    expect(t.total).toBe(24990 + 6990 * 3 + 41990);
  });

  it("4+ pares: 20 % y 6 cuotas si el total supera $60.000", () => {
    const t = cartTotals([{ product: sleep, qty: 4 }], cfg);
    expect(t.tier?.pct).toBe(20);
    expect(t.total).toBe(99960 - 19992);
    expect(t.installment?.cuotas).toBe(6);
    expect(t.nextTier).toBeNull();
  });

  it("carrito vacío: todo en cero, sin cuotas ni sugerencias", () => {
    const t = cartTotals([], cfg);
    expect(t.total).toBe(0);
    expect(t.installment).toBeNull();
    expect(t.nextTier).toBeNull();
    expect(t.gifts).toEqual([]);
  });

  it("producto sin tachado no inventa precio anterior", () => {
    const t = cartTotals([{ product: focus, qty: 2 }], cfg);
    expect(t.lines[0].compareAtLineTotal).toBeNull();
  });
});

describe("regalo por cantidad de pares", () => {
  const cfgItems: PricingConfig = { ...cfg, gifts: [{ id: "g-pack", minItems: 2, label: "+1 SET DE ALMOHADILLAS DE REGALO" }] };
  it("aplica desde N pares de modelos (mezclados)", () => {
    expect(applicableGifts([{ product: focus, qty: 1 }], 26990, cfgItems)).toEqual([]);
    expect(applicableGifts([{ product: focus, qty: 1 }, { product: sleep, qty: 1 }], 51980, cfgItems).map((g) => g.id)).toEqual(["g-pack"]);
  });
  it("los accesorios y packs no cuentan como pares", () => {
    expect(applicableGifts([{ product: focus, qty: 1 }, { product: tips, qty: 3 }, { product: pack, qty: 1 }], 0, cfgItems)).toEqual([]);
  });
});

describe("packPricing (tarjetas de la ficha)", () => {
  const cfgPack: PricingConfig = {
    ...cfg,
    quantityDiscounts: [
      { minItems: 2, pct: 5, label: "LLEVÁ 2: 5% OFF" },
      { minItems: 4, pct: 10, label: "LLEVÁ 4+: 10% OFF" },
    ],
    gifts: [{ id: "g-pack", minItems: 2, label: "+1 SET" }],
  };
  it("1 / 2 / 4 pares: precio por par, total y regalo", () => {
    const [one, two, four] = [1, 2, 4].map((n) => packPricing(24990, n, cfgPack));
    expect([one.unit, two.unit, four.unit]).toEqual([24990, 23741, 22491]);
    expect([one.total, two.total, four.total]).toEqual([24990, 47481, 89964]);
    expect([one.pct, two.pct, four.pct]).toEqual([0, 5, 10]);
    expect([one.gifts.length, two.gifts.length, four.gifts.length]).toEqual([0, 1, 1]);
    expect([one.freeShipping, two.freeShipping, four.freeShipping]).toEqual([false, true, true]);
    expect(four.installment?.cuotas).toBe(6);
  });
  it("da el mismo total que el carrito con los mismos pares", () => {
    for (const n of [1, 2, 3, 4, 5]) {
      const p = packPricing(24990, n, cfgPack);
      const c = cartTotals([{ product: sleep, qty: n }], cfgPack);
      expect(p.total).toBe(c.total);
      expect(p.transfer).toBe(c.transferTotal);
    }
  });
});

describe("config real de la tienda", () => {
  it("los packs de la ficha existen y el 'más elegido' es uno de ellos", () => {
    expect(config.packs.sizes[0]).toBe(1);
    if (config.packs.bestSellerSize != null) expect(config.packs.sizes).toContain(config.packs.bestSellerSize);
  });
  it("los tramos y cuotas anunciados coinciden con la config", () => {
    expect(config.quantityDiscounts.map((t) => t.pct)).toEqual([5, 10]);
    expect(config.installments[0].cuotas).toBe(3);
    expect(config.announcementMessages).toContain("3 CUOTAS SIN INTERÉS");
    expect(config.announcementMessages).toContain(`${config.transferDiscountPct}% OFF CON TRANSFERENCIA`);
  });
  it("la campaña promete 'hasta X% OFF' y X es el tramo máximo", () => {
    const max = Math.max(...config.quantityDiscounts.map((t) => t.pct));
    expect(config.campaign.headline).toContain(`${max}% OFF`);
  });
});
