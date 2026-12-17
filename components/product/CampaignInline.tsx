"use client";

import { Timer } from "lucide-react";
import { config } from "@/data/config";
import { Countdown, useCampaignLive } from "@/components/ui/Countdown";

/** "FIN DE AÑO termina en 5d 05:12:40" en la ficha. No aparece si la campaña terminó. */
export function CampaignInline() {
  const live = useCampaignLive();
  if (live === false) return null;
  return (
    <p className="flex items-center gap-2 rounded-btn bg-sticker px-3 py-2 text-sm font-semibold text-black">
      <Timer className="size-4 shrink-0" aria-hidden />
      <span>
        <strong>{config.campaign.name}</strong> termina en <Countdown className="font-bold" />
      </span>
    </p>
  );
}
