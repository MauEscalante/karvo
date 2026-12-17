"use client";

import { useId, useState } from "react";
import { track } from "@/lib/analytics";

/** Newsletter con honeypot anti-spam (campo oculto que solo completan los bots). */
export function Newsletter({ dark = false }: { dark?: boolean }) {
  const id = useId();
  const [state, setState] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setState("sending");
    try {
      const res = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error();
      track("generate_lead", undefined, { lead_type: "newsletter" });
      setState("ok");
    } catch {
      setState("error");
    }
  }

  if (state === "ok")
    return (
      <p role="status" className="font-semibold">
        ¡Listo! Te vamos a avisar de lanzamientos y ofertas.
      </p>
    );

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md">
      <label htmlFor={`${id}-email`} className="mb-2 block font-display text-lg font-bold">
        Enterate primero de lanzamientos y ofertas
      </label>
      <div className="flex gap-2">
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          placeholder="tu@email.com"
          className={`min-h-12 w-full min-w-0 rounded-btn border px-3 ${dark ? "border-white/40 bg-white/10 text-white placeholder:text-white/70" : "border-neutral-400 bg-white"}`}
        />
        {/* Honeypot: invisible para personas y lectores de pantalla */}
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label htmlFor={`${id}-company`}>No completar</label>
          <input id={`${id}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <button type="submit" disabled={state === "sending"} className="min-h-12 shrink-0 rounded-btn bg-brand px-4 text-[19px] font-bold text-white hover:bg-brand-dark disabled:opacity-60">
          {state === "sending" ? "…" : "Sumarme"}
        </button>
      </div>
      {state === "error" && (
        <p className="mt-1 text-sm" role="alert">
          No pudimos sumarte. Probá de nuevo en un rato.
        </p>
      )}
      <p className={`mt-2 text-xs ${dark ? "text-white/80" : "text-muted"}`}>Sin spam. Te podés dar de baja cuando quieras.</p>
    </form>
  );
}
