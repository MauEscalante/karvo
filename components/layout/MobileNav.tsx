"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { getProductById, models } from "@/data/products";
import { helpLinks, mainNav, shopLinks } from "@/data/navigation";
import { situations } from "@/data/situations";
import { useFocusTrap, useScrollLock } from "@/lib/hooks";
import { ProductImg } from "@/components/ui/primitives";

type Level = "root" | "comprar" | "ayuda";

/** Menú mobile con navegación por niveles y acordeones. */
export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [level, setLevel] = useState<Level>("root");
  const ref = useRef<HTMLDivElement>(null);
  const close = () => {
    onClose();
    setLevel("root");
  };
  useFocusTrap(ref, open, close);
  useScrollLock(open);

  const row = "flex min-h-12 w-full items-center justify-between border-b border-line px-4 text-left font-semibold";

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} aria-hidden />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label="Menú"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.25 }}
            className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-white"
          >
            <div className="flex h-14 items-center justify-between border-b border-line px-2">
              {level === "root" ? (
                <span className="px-2 font-display text-xl font-bold">
                  KARVO<span className="text-brand">.</span>
                </span>
              ) : (
                <button type="button" onClick={() => setLevel("root")} className="flex min-h-11 items-center gap-1 px-2 font-semibold">
                  <ChevronLeft className="size-5" aria-hidden /> Volver
                </button>
              )}
              <button type="button" onClick={close} className="grid size-11 place-items-center" aria-label="Cerrar menú">
                <X aria-hidden />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {level === "root" && (
                <ul>
                  <li>
                    <button type="button" className={row} onClick={() => setLevel("comprar")}>
                      Comprar <ChevronRight className="size-5" aria-hidden />
                    </button>
                  </li>
                  {mainNav.map((n) => (
                    <li key={n.href}>
                      <Link href={n.href} onClick={close} className={row}>
                        {n.label}
                        {"note" in n && <span className="rounded bg-sticker px-1.5 text-[11px] font-bold">QUIZ</span>}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <button type="button" className={row} onClick={() => setLevel("ayuda")}>
                      Ayuda <ChevronRight className="size-5" aria-hidden />
                    </button>
                  </li>
                  <li>
                    <Link href="/cuenta" onClick={close} className={row}>
                      Mi cuenta
                    </Link>
                  </li>
                </ul>
              )}

              {level === "comprar" && (
                <div>
                  <details open className="group border-b border-line">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 font-bold [&::-webkit-details-marker]:hidden">
                      Por situación <ChevronDown className="size-5 group-open:rotate-180" aria-hidden />
                    </summary>
                    <ul className="grid grid-cols-2 gap-2 px-4 pb-4">
                      {situations.map((s) => (
                        <li key={s.slug}>
                          <Link href={`/situacion/${s.slug}`} onClick={close} className="block rounded-lg p-3" style={{ backgroundColor: s.color, color: s.ink }}>
                            <span className="block font-display font-bold">{s.name}</span>
                            <span className="block text-xs opacity-90">
                              {s.recommended
                                .map((id) => getProductById(id)?.name.replace("Karvo ", ""))
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                  <details className="group border-b border-line">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 font-bold [&::-webkit-details-marker]:hidden">
                      Por producto <ChevronDown className="size-5 group-open:rotate-180" aria-hidden />
                    </summary>
                    <ul className="px-2 pb-3">
                      {models.map((p) => (
                        <li key={p.id}>
                          <Link href={`/productos/${p.slug}`} onClick={close} className="flex min-h-12 items-center gap-3 rounded-md px-2 hover:bg-soft">
                            <span className="relative size-10 shrink-0 overflow-hidden rounded">
                              <ProductImg src={p.colors[0].images[0].src} alt="" fill sizes="40px" className="object-cover" />
                            </span>
                            <span>
                              <span className="block font-semibold">{p.name}</span>
                              <span className="block text-xs text-muted">{p.shortSubtitle}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                  <ul>
                    {shopLinks.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} onClick={close} className={row}>
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {level === "ayuda" && (
                <ul>
                  {helpLinks.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} onClick={close} className={row}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
