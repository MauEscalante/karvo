"use client";

import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

// ───────────────────────────── Hora actual (solo cliente) ─────────────────────────────
// Con Cache Components, leer la hora durante el prerender rompe el build. Este hook devuelve
// null en el servidor y durante la hidratación, y la hora real (actualizada cada segundo) después.

let now: number | null = null;
let timer: ReturnType<typeof setInterval> | undefined;
const nowListeners = new Set<() => void>();

function subscribeNow(cb: () => void) {
  nowListeners.add(cb);
  if (!timer) {
    now = Date.now();
    timer = setInterval(() => {
      now = Date.now();
      nowListeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    nowListeners.delete(cb);
    if (nowListeners.size === 0 && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

export function useNow(): number | null {
  return useSyncExternalStore(
    subscribeNow,
    () => now,
    () => null,
  );
}

// ───────────────────────────── ¿Ya hidrató? ─────────────────────────────

const noop = () => () => {};
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

// ───────────────────────────── localStorage reactivo ─────────────────────────────

const storageListeners = new Set<() => void>();

export function writeStorage(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {}
  storageListeners.forEach((l) => l());
}

export function useStorageValue(key: string): string | null {
  return useSyncExternalStore(
    (cb) => {
      storageListeners.add(cb);
      window.addEventListener("storage", cb);
      return () => {
        storageListeners.delete(cb);
        window.removeEventListener("storage", cb);
      };
    },
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
}

// ───────────────────────────── Accesibilidad de diálogos ─────────────────────────────

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Focus trap para drawers y modales: mueve el foco adentro al abrir, lo mantiene adentro con
 * Tab / Shift+Tab, cierra con Esc y devuelve el foco al elemento que lo abrió.
 */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean, onClose: () => void) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!active) return;
    const opener = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const first = () => el?.querySelectorAll<HTMLElement>(FOCUSABLE)[0];
    // Esperar al próximo frame para que el panel ya esté montado/visible.
    const raf = requestAnimationFrame(() => (el?.querySelector<HTMLElement>("[data-autofocus]") ?? first() ?? el)?.focus());

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !el) return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.offsetParent !== null);
      if (items.length === 0) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      if (opener && document.contains(opener)) opener.focus();
    };
  }, [active, ref]);
}

/** Bloquea el scroll del body mientras `active` (sin saltos por la barra de scroll). */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const { overflow, paddingRight } = document.body.style;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    return () => {
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, [active]);
}
