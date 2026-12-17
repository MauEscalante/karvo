"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { getProductById, models } from "@/data/products";
import { shopLinks } from "@/data/navigation";
import { situations } from "@/data/situations";
import { ProductImg } from "@/components/ui/primitives";

/** Mega-menú "Comprar": por situación (con su color) y por producto. */
export function MegaMenu({ open, onNavigate, onMouseEnter }: { open: boolean; onNavigate: () => void; onMouseEnter: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mega-menu"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.15 }}
          onMouseEnter={onMouseEnter}
          className="absolute inset-x-0 top-full hidden border-b border-line bg-white shadow-xl lg:block"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-[1fr_300px] gap-8 px-6 py-6">
            <div>
              <p className="mb-3 text-xs font-bold tracking-widest text-muted uppercase">Por situación</p>
              <ul className="grid grid-cols-5 gap-3">
                {situations.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/situacion/${s.slug}`} onClick={onNavigate} className="group block overflow-hidden rounded-lg" style={{ backgroundColor: s.color, color: s.ink }}>
                      <div className="relative aspect-[4/5]">
                        <ProductImg src={s.image.src} alt={s.image.alt} fill sizes="200px" className="object-cover transition-transform duration-300 group-hover:scale-105" />
                      </div>
                      <p className="px-3 py-2 font-display font-bold">{s.name}</p>
                    </Link>
                    <ul className="mt-2 space-y-1 text-sm">
                      {s.recommended.map((id) => {
                        const p = getProductById(id);
                        return p ? (
                          <li key={id}>
                            <Link href={`/productos/${p.slug}`} onClick={onNavigate} className="text-muted hover:text-black hover:underline">
                              {p.name}
                            </Link>
                          </li>
                        ) : null;
                      })}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-3 text-xs font-bold tracking-widest text-muted uppercase">Por producto</p>
              <ul className="space-y-1">
                {models.map((p) => (
                  <li key={p.id}>
                    <Link href={`/productos/${p.slug}`} onClick={onNavigate} className="flex items-center gap-3 rounded-md p-1.5 hover:bg-soft">
                      <span className="relative size-12 shrink-0 overflow-hidden rounded-md">
                        <ProductImg src={p.colors[0].images[0].src} alt="" fill sizes="48px" className="object-cover" />
                      </span>
                      <span>
                        <span className="block font-semibold">{p.name}</span>
                        <span className="block text-sm text-muted">{p.shortSubtitle}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-4 space-y-1 border-t border-line pt-3 text-sm font-semibold">
                {shopLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} onClick={onNavigate} className="flex min-h-9 items-center hover:underline">
                      {l.label} →
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
