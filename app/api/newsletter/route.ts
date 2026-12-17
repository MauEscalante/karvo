import { EMAIL_RE, readForm } from "@/lib/api";

/** Newsletter (mock). TODO: conectar con Klaviyo / Mailchimp / Brevo. */
export async function POST(req: Request) {
  const data = await readForm(req);
  if (!data) return Response.json({ error: "invalid" }, { status: 400 });
  // Honeypot: el campo "company" está oculto; si viene completo es un bot. Respondemos OK sin guardar.
  if (data.company) return Response.json({ ok: true });
  if (!EMAIL_RE.test(data.email ?? "")) return Response.json({ error: "email" }, { status: 422 });
  console.info("[newsletter] alta", data.email);
  return Response.json({ ok: true });
}
