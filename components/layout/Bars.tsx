"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Pause, Play } from "lucide-react";
import { config } from "@/data/config";
import { Countdown, useCampaignLive } from "@/components/ui/Countdown";

/** Franja de anuncios con marquee infinito. Se pausa con hover, con foco o con el botón. */
export function AnnouncementBar() {
  const [paused, setPaused] = useState(false);
  const msgs = config.announcementMessages;
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {msgs.map((m) => (
        <li key={m} className="flex items-center px-6 whitespace-nowrap">
          {m}
          <span className="ml-12 opacity-60" aria-hidden>
            ✦
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="relative bg-black text-[12px] font-semibold tracking-wider text-white uppercase">
      <div className="group flex h-8 items-center overflow-hidden pr-10" aria-label="Anuncios" role="region">
        <div
          className={clsx("flex w-max animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]", paused && "[animation-play-state:paused]")}
        >
          {row(false)}
          {row(true)}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        className="absolute top-0 right-0 grid h-8 w-10 place-items-center bg-black"
        aria-label={paused ? "Reanudar anuncios" : "Pausar anuncios"}
        aria-pressed={paused}
      >
        {paused ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
      </button>
    </div>
  );
}

/** "FIN DE AÑO TERMINA EN 05:12:40". Se oculta sola cuando la campaña termina. */
export function CampaignBar() {
  const live = useCampaignLive();
  if (!config.campaign.active || live === false) return null;
  return (
    <div className="bg-sticker text-black">
      <Link href="/ofertas" className="mx-auto flex min-h-10 max-w-7xl flex-wrap items-center justify-center gap-x-2 px-4 py-1 text-sm font-semibold">
        <span className="font-display font-bold tracking-wide">{config.campaign.name}</span>
        <span>TERMINA EN</span>
        <Countdown className="font-bold" />
        <span className="underline underline-offset-2">Ver ofertas</span>
      </Link>
    </div>
  );
}
