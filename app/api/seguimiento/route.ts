import { EMAIL_RE, missing, readForm } from "@/lib/api";

/** Seguimiento (mock). TODO: buscar el pedido y enviar el estado por email. */
export async function POST(req: Request) {
  const data = await readForm(req);
  if (!data) return Response.json({ error: "invalid" }, { status: 400 });
  if (data.company_hp) return Response.json({ ok: true });
  if (missing(data, ["order", "email"]).length || !EMAIL_RE.test(data.email)) return Response.json({ error: "fields" }, { status: 422 });
  return Response.json({ ok: true });
}
