"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { config } from "@/data/config";
import { Countdown, useCampaignLive } from "@/components/ui/Countdown";
import { ProductImg, btn } from "@/components/ui/primitives";

/** REEMPLAZAR: video lifestyle comprimido (MP4/WebM, < 2 MB) + poster. null = solo imagen. */
const HERO_VIDEO: { src: string; poster: string } | null = null;
const HERO_IMAGE = { src: config.media.usePlaceholders ? "/placeholders/hero.svg" : "/hero.webp", alt: "Persona durmiendo tranquila con tapones Karvo" };

function HeroMedia() {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  if (!HERO_VIDEO)
    return <ProductImg src={HERO_IMAGE.src} alt={HERO_IMAGE.alt} fill loading="eager" fetchPriority="high" sizes="100vw" className="object-cover" />;
  return (
    <>
      <video ref={ref} src={HERO_VIDEO.src} poster={HERO_VIDEO.poster} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" aria-hidden />
      <button
        type="button"
        onClick={() => {
          const v = ref.current;
          if (!v) return;
          if (v.paused) void v.play();
          else v.pause();
          setPlaying(!v.paused);
        }}
        className="absolute right-4 bottom-4 z-10 grid size-11 place-items-center rounded-full bg-black/60 text-white"
        aria-label={playing ? "Pausar video" : "Reproducir video"}
      >
        {playing ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />}
      </button>
    </>
  );
}

/** Hero de campaña mientras está vigente; si terminó, hero de marca con el quiz. */
export function HomeHero() {
  const live = useCampaignLive();
  const campaign = config.campaign.active && live !== false;

  return (
    <section className="relative isolate overflow-hidden bg-dormir text-white">
      <div className="absolute inset-0 -z-10">
        <HeroMedia />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
      </div>
      <div className="mx-auto flex min-h-[460px] max-w-7xl flex-col justify-center px-4 py-14 md:min-h-[560px] md:px-6">
        {campaign ? (
          <div className="max-w-xl">
            <p className="inline-block rounded bg-sticker px-2 py-1 font-display text-sm font-bold tracking-widest text-black">{config.campaign.name}</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] font-bold uppercase md:text-6xl">{config.campaign.headline}</h1>
            <p className="mt-4 text-lg">
              Termina en <Countdown className="font-bold" />
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/ofertas" className={btn.primary}>
                Ver ofertas
              </Link>
              <Link href="/quiz" className="inline-flex min-h-12 items-center rounded-btn border-2 border-white px-5 font-bold hover:bg-white hover:text-black">
                Encontrá tus tapones
              </Link>
            </div>
          </div>
        ) : (
          <div className="max-w-xl">
            <h1 className="font-display text-5xl leading-[1.05] font-bold uppercase md:text-7xl">{config.claim}</h1>
            <p className="mt-4 text-lg">Tapones reutilizables para dormir, concentrarte, ir a recitales o bajarle el volumen al día.</p>
            <Link href="/quiz" className={`${btn.primary} mt-6`}>
              Encontrá tus tapones (quiz de 1 min)
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
