"use client";

import { config } from "@/data/config";
import { useNow } from "@/lib/hooks";

const pad = (n: number) => String(n).padStart(2, "0");

export function splitRemaining(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

const endFmt = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Argentina/Buenos_Aires",
});

/**
 * Cuenta regresiva hasta la fecha REAL de fin de la campaña (config.campaign.endsAt).
 * No se reinicia al recargar: siempre es el mismo instante para todos.
 * Si la campaña terminó, no renderiza nada.
 */
export function Countdown({ endsAt = config.campaign.endsAt, className }: { endsAt?: string; className?: string }) {
  const now = useNow();
  const end = new Date(endsAt).getTime();

  if (now !== null && end <= now) return null;

  const r = now === null ? null : splitRemaining(end - now);
  const text = r ? `${r.d > 0 ? `${r.d}d ` : ""}${pad(r.h)}:${pad(r.m)}:${pad(r.s)}` : "--:--:--";

  return (
    <span className={className}>
      <span role="timer" aria-hidden className="font-mono tabular-nums">
        {text}
      </span>
      <span className="sr-only">Termina el {endFmt.format(new Date(endsAt))} (hora de Argentina)</span>
    </span>
  );
}

/** true si la campaña está vigente; null mientras no se conoce la hora (antes de hidratar). */
export function useCampaignLive(): boolean | null {
  const now = useNow();
  if (!config.campaign.active) return false;
  if (now === null) return null;
  return new Date(config.campaign.endsAt).getTime() > now;
}
