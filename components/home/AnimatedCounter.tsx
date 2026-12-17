"use client";

import { useEffect, useRef } from "react";
import { animate, useInView } from "motion/react";

/** Contador animado (solo para números REALES de config.socialProof). */
export function AnimatedCounter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    const controls = animate(0, value, {
      duration: 1.4,
      ease: "easeOut",
      onUpdate: (v) => (el.textContent = Math.round(v).toLocaleString("es-AR")),
    });
    return () => controls.stop();
  }, [inView, value]);
  return <span ref={ref}>{value.toLocaleString("es-AR")}</span>;
}
