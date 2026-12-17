import type { PaymentProvider } from "./types";

/**
 * Mercado Pago Checkout Pro.
 *
 * - El access token va SOLO en el servidor: MP_ACCESS_TOKEN en .env.local (nunca NEXT_PUBLIC_).
 * - Sin token, funciona en modo mock (redirige directo a la página de gracias).
 * - Confirmá el pago con el webhook (app/api/webhooks/mercadopago), no solo con la redirección:
 *   el cliente puede cerrar la pestaña antes de volver.
 * - Las cuotas sin interés se configuran en la cuenta de Mercado Pago (o con `payment_methods`
 *   en la preferencia). Tienen que coincidir con data/config.ts.
 */
export const mercadoPagoProvider: PaymentProvider = {
  id: "mercadopago",
  async createPayment(order, baseUrl) {
    const token = process.env.MP_ACCESS_TOKEN;
    if (!token) {
      return { redirectUrl: `${baseUrl}/checkout/gracias?pedido=${order.id}`, mock: true };
    }

    const res = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        external_reference: order.id,
        items: [
          {
            id: order.id,
            title: `Pedido Karvo ${order.id}`,
            quantity: 1,
            currency_id: "ARS",
            unit_price: order.total,
          },
        ],
        payer: { email: order.email, name: order.payerName },
        back_urls: {
          success: `${baseUrl}/checkout/gracias?pedido=${order.id}`,
          pending: `${baseUrl}/checkout/gracias?pedido=${order.id}&estado=pendiente`,
          failure: `${baseUrl}/checkout?error=pago`,
        },
        auto_return: "approved",
        notification_url: `${baseUrl}/api/webhooks/mercadopago`,
        statement_descriptor: "KARVO",
      }),
    });
    if (!res.ok) throw new Error(`Mercado Pago respondió ${res.status}`);
    const pref = (await res.json()) as { init_point: string };
    return { redirectUrl: pref.init_point };
  },
};
