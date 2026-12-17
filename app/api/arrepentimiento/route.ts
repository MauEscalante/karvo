import { EMAIL_RE, missing, readForm } from "@/lib/api";

/**
 * Botón de arrepentimiento (Res. 424/2020): devuelve un código de trámite al instante.
 * TODO: guardar la solicitud y notificar al equipo (hay 24 h para contactar al cliente).
 */
export async function POST(req: Request) {
  const data = await readForm(req);
  if (!data) return Response.json({ error: "invalid" }, { status: 400 });
  if (data.company_hp) return Response.json({ ok: true, code: "ARR-000000" });
  if (missing(data, ["order", "name", "dni", "email"]).length || !EMAIL_RE.test(data.email)) return Response.json({ error: "fields" }, { status: 422 });
  const code = `ARR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  console.info("[arrepentimiento]", code, data.order);
  return Response.json({ ok: true, code });
}
