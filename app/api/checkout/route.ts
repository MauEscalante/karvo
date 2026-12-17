import { getProductById } from "@/data/products";
import { EMAIL_RE } from "@/lib/api";
import { paymentProviders, type Order, type PaymentMethod } from "@/lib/payments";
import { cartTotals } from "@/lib/pricing";
import { quoteShipping } from "@/lib/shipping";
import type { Product } from "@/lib/types";

type Body = {
  lines: { productId: string; colorName: string; qty: number }[];
  contact: { email: string; firstName: string; lastName: string; phone: string; dni: string };
  shipping: { cp: string; optionId: string };
  payment: PaymentMethod;
};

/**
 * Crea el pedido. Los precios y totales se RECALCULAN acá con lib/pricing (nunca se confía en
 * lo que manda el navegador). TODO: guardar el pedido en una base y validar stock real.
 */
export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const lines = (body.lines ?? []).flatMap((l) => {
    const product = getProductById(l.productId);
    const qty = Math.max(0, Math.min(20, Math.floor(Number(l.qty) || 0)));
    return product && qty > 0 ? [{ product: product as Product, colorName: String(l.colorName), qty }] : [];
  });
  if (!lines.length) return Response.json({ error: "empty" }, { status: 422 });

  const c = body.contact ?? ({} as Body["contact"]);
  if (!EMAIL_RE.test(c.email ?? "") || !c.firstName || !c.lastName || !c.phone || !c.dni) return Response.json({ error: "contact" }, { status: 422 });

  const payment: PaymentMethod = body.payment === "transfer" ? "transfer" : "mercadopago";
  const totals = cartTotals(lines);
  const quote = quoteShipping(body.shipping?.cp ?? "", totals.total, new Date());
  const option = quote?.options.find((o) => o.id === body.shipping?.optionId);
  if (!option) return Response.json({ error: "shipping" }, { status: 422 });

  const productsTotal = payment === "transfer" ? totals.transferTotal : totals.total;
  const order: Order = {
    id: `K${Date.now().toString(36).toUpperCase()}${crypto.randomUUID().slice(0, 4).toUpperCase()}`,
    lines: lines.map((l) => ({ productId: l.product.id, name: l.product.name, colorName: l.colorName, qty: l.qty, unitPrice: l.product.price })),
    email: c.email,
    payerName: `${c.firstName} ${c.lastName}`,
    subtotal: totals.subtotal,
    quantityDiscount: totals.quantityDiscountAmount,
    transferDiscount: payment === "transfer" ? totals.transferSavings : 0,
    shippingCost: option.cost,
    total: productsTotal + option.cost,
    payment,
  };

  const baseUrl = new URL(req.url).origin;
  try {
    const result = await paymentProviders[payment].createPayment(order, baseUrl);
    return Response.json({ order, ...result });
  } catch (e) {
    console.error("[checkout]", e);
    return Response.json({ error: "payment" }, { status: 502 });
  }
}
