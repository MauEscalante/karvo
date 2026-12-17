/** Helpers para las API mock: leer JSON, cortar bots (honeypot) y validar campos mínimos. */
export async function readForm(req: Request): Promise<Record<string, string> | null> {
  try {
    const data = (await req.json()) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v ?? "").slice(0, 2000)]));
  } catch {
    return null;
  }
}


export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function missing(data: Record<string, string>, fields: string[]): string[] {
  return fields.filter((f) => !data[f]?.trim());
}
