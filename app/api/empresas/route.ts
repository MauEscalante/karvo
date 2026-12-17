import { EMAIL_RE, missing, readForm } from "@/lib/api";

/** Leads B2B (mock). TODO: enviar al CRM o por email al equipo comercial. */
export async function POST(req: Request) {
  const data = await readForm(req);
  if (!data) return Response.json({ error: "invalid" }, { status: 400 });
  if (data.company_hp) return Response.json({ ok: true });
  if (missing(data, ["company", "name", "email", "type", "qty"]).length || !EMAIL_RE.test(data.email)) return Response.json({ error: "fields" }, { status: 422 });
  console.info("[empresas] lead", data.company, data.qty);
  return Response.json({ ok: true });
}
