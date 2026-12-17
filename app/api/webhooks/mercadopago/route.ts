/**
 * Webhook de Mercado Pago (notificaciones de pago).
 * TODO antes de producción:
 *  1. Validar la firma (header x-signature) con el secreto del webhook.
 *  2. Consultar el pago con GET /v1/payments/{id} usando MP_ACCESS_TOKEN.
 *  3. Marcar el pedido (external_reference) como pagado y descontar stock.
 *  4. Responder 200 rápido (MP reintenta si no).
 */
export async function POST(req: Request) {
  const body = await req.text();
  console.info("[mp-webhook]", body.slice(0, 500));
  return new Response(null, { status: 200 });
}
