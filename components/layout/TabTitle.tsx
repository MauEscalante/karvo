"use client";

import { useEffect } from "react";
import { config } from "@/data/config";

const ACTIVE_TITLE = config.brand; // "Karvo"
const AWAY_TITLES = ["¡Mirá esta oferta! 🔥", "¡Volvé! 👋"];
/** Segundos fuera de la pestaña antes de empezar a alternar. */
const AWAY_DELAY_MS = 3000;
/** Cada cuánto cambia el título mientras no está activa. */
// 1 s es el mínimo real: con la pestaña en segundo plano, Chrome y los demás navegadores no corren los timers más seguido.
const SWAP_MS = 1000;

/**
 * Título de la pestaña: "Karvo" mientras está activa; si el usuario se va a otra pestaña,
 * a los pocos segundos alterna entre "¡Mirá esta oferta!" y "¡Volvé!".
 * El <title> que reciben Google y las redes (metadata) no cambia: esto es solo en el navegador.
 */
export function TabTitle() {
  useEffect(() => {
    let desired = ACTIVE_TITLE;
    let delay: ReturnType<typeof setTimeout> | undefined;
    let swap: ReturnType<typeof setInterval> | undefined;

    const apply = (t: string) => {
      desired = t;
      if (document.title !== t) document.title = t;
    };

    const stop = () => {
      clearTimeout(delay);
      clearInterval(swap);
    };

    const onVisibility = () => {
      stop();
      if (document.visibilityState === "visible") {
        apply(ACTIVE_TITLE);
        return;
      }
      delay = setTimeout(() => {
        let i = 0;
        apply(AWAY_TITLES[i]);
        swap = setInterval(() => {
          i = (i + 1) % AWAY_TITLES.length;
          apply(AWAY_TITLES[i]);
        }, SWAP_MS);
      }, AWAY_DELAY_MS);
    };

    // Next vuelve a escribir el <title> de la metadata al navegar: lo reponemos.
    const observer = new MutationObserver(() => {
      if (document.title !== desired) document.title = desired;
    });
    observer.observe(document.head, { subtree: true, childList: true, characterData: true });

    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return null;
}
