"use client";

import { useId, useState } from "react";
import { track } from "@/lib/analytics";
import { btn } from "./primitives";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number";
  inputMode?: "text" | "email" | "tel" | "numeric";
  autoComplete?: string;
  required?: boolean;
  as?: "textarea" | "select";
  options?: string[];
  hint?: string;
};

/**
 * Formulario simple con validación al salir del campo, honeypot anti-spam y envío JSON a una API.
 * La respuesta puede traer `code` (ej. código de trámite del botón de arrepentimiento).
 */
export function SimpleForm({
  endpoint,
  fields,
  submitLabel,
  successTitle,
  successText,
  leadType,
}: {
  endpoint: string;
  fields: Field[];
  submitLabel: string;
  successTitle: string;
  successText: string;
  leadType: string;
}) {
  const id = useId();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [done, setDone] = useState<{ code?: string } | null>(null);

  function validate(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): string {
    if (el.validity.valueMissing) return "Completá este campo.";
    if (el.validity.typeMismatch && el.type === "email") return "Revisá el email (ej. nombre@gmail.com).";
    return "";
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const next: Record<string, string> = {};
    for (const f of fields) {
      const el = form.elements.namedItem(f.name) as HTMLInputElement | null;
      if (el) {
        const msg = validate(el);
        if (msg) next[f.name] = msg;
      }
    }
    setErrors(next);
    if (Object.keys(next).length) {
      (form.elements.namedItem(Object.keys(next)[0]) as HTMLElement | null)?.focus();
      return;
    }
    setState("sending");
    try {
      const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { code?: string };
      track("generate_lead", undefined, { lead_type: leadType });
      setDone(data);
    } catch {
      setState("error");
    }
  }

  if (done)
    return (
      <div role="status" className="rounded-xl bg-soft p-6">
        <p className="font-display text-xl font-bold">{successTitle}</p>
        <p className="mt-2">{successText}</p>
        {done.code && (
          <p className="mt-3">
            Tu código de trámite: <strong className="font-mono text-lg">{done.code}</strong>
          </p>
        )}
      </div>
    );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {fields.map((f) => {
        const fid = `${id}-${f.name}`;
        const err = errors[f.name];
        const common = {
          id: fid,
          name: f.name,
          required: f.required,
          "aria-invalid": Boolean(err),
          "aria-describedby": err ? `${fid}-err` : f.hint ? `${fid}-hint` : undefined,
          onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setErrors((x) => ({ ...x, [f.name]: validate(e.target) })),
          className: "w-full rounded-btn border border-neutral-400 px-3 aria-[invalid=true]:border-sale",
        };
        return (
          <div key={f.name}>
            <label htmlFor={fid} className="mb-1 block text-sm font-semibold">
              {f.label} {!f.required && <span className="font-normal text-muted">(opcional)</span>}
            </label>
            {f.as === "textarea" ? (
              <textarea {...common} rows={4} className={`${common.className} py-2`} />
            ) : f.as === "select" ? (
              <select {...common} className={`${common.className} min-h-12`} defaultValue="">
                <option value="" disabled>
                  Elegí una opción
                </option>
                {f.options?.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input {...common} type={f.type ?? "text"} inputMode={f.inputMode} autoComplete={f.autoComplete} className={`${common.className} min-h-12`} />
            )}
            {f.hint && !err && (
              <p id={`${fid}-hint`} className="mt-1 text-xs text-muted">
                {f.hint}
              </p>
            )}
            {err && (
              <p id={`${fid}-err`} className="mt-1 text-sm text-sale">
                {err}
              </p>
            )}
          </div>
        );
      })}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${id}-company_hp`}>No completar</label>
        <input id={`${id}-company_hp`} name="company_hp" tabIndex={-1} autoComplete="off" />
      </div>
      {state === "error" && (
        <p role="alert" className="text-sm text-sale">
          No pudimos enviarlo. Probá de nuevo o escribinos por WhatsApp.
        </p>
      )}
      <button type="submit" disabled={state === "sending"} className={`${btn.primary} w-full sm:w-auto`}>
        {state === "sending" ? "Enviando…" : submitLabel}
      </button>
    </form>
  );
}
