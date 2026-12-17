"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, ShoppingBag, X } from "lucide-react";
import { getProductById } from "@/data/products";
import { situationColor } from "@/data/situations";
import { toItem, track } from "@/lib/analytics";
import { useCart, useCartTotals } from "@/lib/cart-store";
import { useFocusTrap, useScrollLock } from "@/lib/hooks";
import { pickUpsells } from "@/lib/upsell";
import { ProductImg, btn } from "@/components/ui/primitives";
import { FreeShippingBar, QuantityTierBar, TrustBadges } from "./CartBars";
import { CartLineItem, CartSummary, GiftLines, UpsellCards } from "./CartParts";

/**
 * Bolsa lateral que entra desde la IZQUIERDA (translateX(-100%) → 0 en 300 ms).
 * Accesible: role=dialog + aria-modal, focus trap, Esc/overlay/X para cerrar, bloqueo de scroll
 * y el foco vuelve al botón que la abrió.
 */
export function CartDrawer() {
  const isOpen = useCart((s) => s.isOpen);
  const close = useCart((s) => s.close);
  const lastAdded = useCart((s) => s.lastAdded);
  const dismissToast = useCart((s) => s.dismissToast);
  const removed = useCart((s) => s.removed);
  const undoRemove = useCart((s) => s.undoRemove);
  const { resolved, totals } = useCartTotals();
  const panelRef = useRef<HTMLDivElement>(null);

  useFocusTrap(panelRef, isOpen, close);
  useScrollLock(isOpen);

  // view_cart al abrir
  useEffect(() => {
    if (!isOpen) return;
    track("view_cart", {
      items: useCart.getState().lines.flatMap((l) => {
        const p = getProductById(l.productId);
        return p ? [toItem(p, l.qty, l.colorName)] : [];
      }),
    });
  }, [isOpen]);

  // El toast "¡Agregado!" dura 3 s
  useEffect(() => {
    if (!lastAdded) return;
    const t = setTimeout(dismissToast, 3000);
    return () => clearTimeout(t);
  }, [lastAdded, dismissToast]);

  const upsells = useMemo(() => pickUpsells(totals, resolved.map((l) => l.product)), [totals, resolved]);
  const added = lastAdded ? getProductById(lastAdded.productId) : undefined;
  const addedImg = added ? (added.colors.find((c) => c.name === lastAdded!.colorName) ?? added.colors[0]).images[0] : undefined;
  const removedProduct = removed ? getProductById(removed.line.productId) : undefined;
  const empty = resolved.length === 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60]">
          <motion.div
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={close}
            aria-hidden
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            tabIndex={-1}
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 left-0 flex w-full max-w-[440px] flex-col bg-white shadow-2xl"
          >
            {/* Encabezado */}
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 id="cart-title" className="font-display text-xl font-bold">
                Tu bolsa ({totals.itemsCount})
              </h2>
              <button type="button" onClick={close} className="grid size-11 place-items-center rounded-full hover:bg-soft" aria-label="Cerrar la bolsa">
                <X aria-hidden />
              </button>
            </div>

            {/* Toast de agregado */}
            <AnimatePresence>
              {added && addedImg && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden bg-ship text-white"
                  role="status"
                >
                  <div className="flex items-center gap-3 px-4 py-2">
                    <span className="relative size-10 shrink-0 overflow-hidden rounded" style={{ backgroundColor: situationColor(added.situations[0]).bg }}>
                      <ProductImg src={addedImg.src} alt="" fill sizes="40px" className="object-cover" />
                    </span>
                    <p className="flex items-center gap-1.5 text-sm font-semibold">
                      <CheckCircle2 className="size-4" aria-hidden /> ¡Agregado a tu bolsa!
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {empty ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
                <ShoppingBag className="size-12" aria-hidden />
                <p className="font-display text-xl font-bold">Tu bolsa está vacía</p>
                <p className="text-muted">¿No sabés cuáles elegir? Te ayudamos en 1 minuto.</p>
                <Link href="/quiz" onClick={close} className={btn.primary}>
                  Encontrá tus tapones
                </Link>
                {removed && removedProduct && (
                  <button type="button" onClick={undoRemove} className={btn.link}>
                    Deshacer: volver a agregar {removedProduct.name}
                  </button>
                )}
                <TrustBadges className="mt-6 w-full" compact />
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
                  <FreeShippingBar progress={totals.shipping} />
                  <QuantityTierBar eligibleCount={totals.eligibleCount} tier={totals.tier} nextTier={totals.nextTier} />

                  {removed && removedProduct && (
                    <p className="flex items-center justify-between rounded-md bg-soft px-3 py-2 text-sm" role="status">
                      <span>Sacaste {removedProduct.name}.</span>
                      <button type="button" onClick={undoRemove} className={btn.link}>
                        Deshacer
                      </button>
                    </p>
                  )}

                  <ul className="divide-y divide-line">
                    {resolved.map((l) => (
                      <CartLineItem key={l.key} line={l} onNavigate={close} />
                    ))}
                    <GiftLines totals={totals} />
                  </ul>

                  <UpsellCards upsells={upsells} />
                  <TrustBadges className="pt-3" compact />
                </div>

                {/* Pie fijo: resumen + CTA */}
                <div className="border-t border-line bg-white px-4 pt-3 pb-safe shadow-[0_-8px_16px_-12px_rgba(0,0,0,.25)]">
                  <CartSummary totals={totals} />
                  <Link
                    href="/checkout"
                    onClick={() => {
                      track("begin_checkout", {
                        value: totals.total,
                        items: resolved.map((l) => toItem(l.product, l.qty, l.colorName)),
                      });
                      close();
                    }}
                    className={`${btn.primary} mt-3 w-full`}
                  >
                    Iniciar compra
                  </Link>
                  <button type="button" onClick={close} className="mt-1 min-h-11 w-full text-sm font-semibold underline underline-offset-2">
                    Seguir comprando
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
