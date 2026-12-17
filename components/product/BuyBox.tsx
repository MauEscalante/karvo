"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bell, Check, Loader2 } from "lucide-react";
import { config } from "@/data/config";
import { situationColor } from "@/data/situations";
import { toItem, track } from "@/lib/analytics";
import { useCart } from "@/lib/cart-store";
import { ars } from "@/lib/format";
import { quantityTotal, transferPrice } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { ProductImg, btn } from "@/components/ui/primitives";
import { ColorSwatches } from "./ColorSwatches";
import { useProductColor } from "./ProductContext";
import { QuantitySelector } from "./QuantitySelector";

/**
 * Caja de compra: color, cantidad con tramos, aviso de stock (solo real, ≤ umbral),
 * "Agregar a la bolsa" y barra fija inferior en mobile.
 * `stock` viene en vivo del servidor (getLiveStock); sin él, el botón espera.
 */
export function BuyBox({ product, stock }: { product: Product; stock?: Record<string, number> }) {
  const { color, setColor } = useProductColor();
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<"idle" | "adding" | "done">("idle");
  const [showSticky, setShowSticky] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const add = useCart((s) => s.add);
  const open = useCart((s) => s.open);
  const inBag = useCart((s) => s.hydrated && s.lines.some((l) => l.productId === product.id && l.colorName === color));

  const pending = stock === undefined;
  const available = stock?.[color] ?? 0;
  const out = !pending && available <= 0;
  const low = !pending && available > 0 && available <= config.lowStockThreshold;
  const hasTiers = product.kind === "model";
  const current = product.colors.find((c) => c.name === color) ?? product.colors[0];

  // Barra fija: aparece cuando el botón principal sale de la pantalla.
  useEffect(() => {
    const el = buttonRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function onAdd() {
    if (pending || out || status === "adding") return;
    setStatus("adding");
    setTimeout(() => {
      add(product.id, color, Math.min(qty, available));
      setStatus("done");
      setTimeout(() => setStatus("idle"), 1500);
    }, 300);
  }

  const label =
    status === "adding" ? (
      <>
        <Loader2 className="size-5 animate-spin" aria-hidden /> Agregando…
      </>
    ) : status === "done" ? (
      <>
        <Check className="size-5" aria-hidden /> ¡Listo!
      </>
    ) : pending ? (
      "Consultando stock…"
    ) : out ? (
      "Sin stock en este color"
    ) : (
      "Agregar a la bolsa"
    );

  return (
    <div className="space-y-5">
      {product.colors.length > 1 && (
        <ColorSwatches
          colors={product.colors}
          value={color}
          onChange={(c) => {
            setColor(c);
            setQty(1);
          }}
          stock={stock}
          size="lg"
          showName
        />
      )}

      {out ? (
        <NotifyMe productName={product.name} color={color} />
      ) : (
        <QuantitySelector price={product.price} qty={qty} onChange={setQty} hasTiers={hasTiers} max={Math.max(1, Math.min(20, available || 20))} />
      )}

      {low && (
        <p className="text-sm font-semibold text-sale" role="status">
          Quedan {available} {available === 1 ? "unidad" : "unidades"} en {color}.
        </p>
      )}

      <div>
        <button ref={buttonRef} type="button" onClick={onAdd} disabled={pending || out} className={`${btn.primary} w-full ${status === "done" ? "bg-ship hover:bg-ship" : ""}`}>
          {label}
        </button>
        {inBag && (
          <p className="mt-2 flex items-center justify-center gap-1 text-sm">
            <Check className="size-4 text-ship" aria-hidden /> Ya está en tu bolsa ·{" "}
            <button type="button" onClick={open} className={btn.link}>
              Ver bolsa
            </button>
          </p>
        )}
      </div>

      {/* Barra fija inferior (solo mobile) */}
      <AnimatePresence>
        {showSticky && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white px-4 pt-2 pb-safe shadow-[0_-6px_16px_-8px_rgba(0,0,0,.25)] md:hidden"
          >
            <div className="flex items-center gap-3">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-md" style={{ backgroundColor: situationColor(product.situations[0]).bg }}>
                <ProductImg src={current.images[0].src} alt="" fill sizes="48px" className="object-cover" />
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-sm font-semibold">{product.name}</p>
                <p className="text-sm">
                  <strong className="text-accent-ink">{ars(transferPrice(hasTiers ? quantityTotal(product.price, qty).total : product.price * qty))}</strong>{" "}
                  <span className="text-xs text-muted">con transferencia</span>
                </p>
              </div>
              <button type="button" onClick={onAdd} disabled={pending || out} className={`${btn.primary} min-h-12 shrink-0 px-4 text-[19px]`}>
                {status === "done" ? "¡Listo!" : out ? "Sin stock" : "Agregar"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Espacio para que la barra fija no tape el final de la página en mobile */}
      <div className="h-0" aria-hidden />
    </div>
  );
}

function NotifyMe({ productName, color }: { productName: string; color: string }) {
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <p className="rounded-lg bg-soft p-3 text-sm" role="status">
        Listo: te avisamos por email cuando vuelva {productName} en {color}.
      </p>
    );
  return (
    <form
      className="rounded-lg bg-soft p-3"
      onSubmit={(e) => {
        e.preventDefault();
        // TODO: guardar el pedido de aviso (API propia o la de la plataforma).
        track("generate_lead", undefined, { lead_type: "back_in_stock", product: productName, color });
        setSent(true);
      }}
    >
      <label htmlFor="notify-email" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold">
        <Bell className="size-4" aria-hidden /> Avisarme cuando vuelva
      </label>
      <div className="flex gap-2">
        <input id="notify-email" type="email" inputMode="email" autoComplete="email" required placeholder="tu@email.com" className="min-h-11 w-full min-w-0 rounded-btn border border-neutral-400 bg-white px-3" />
        <button type="submit" className={`${btn.dark} shrink-0`}>
          Avisarme
        </button>
      </div>
    </form>
  );
}

/** Dispara view_item una vez al entrar a la ficha. */
export function TrackViewItem({ product }: { product: Product }) {
  useEffect(() => {
    track("view_item", { value: product.price, items: [toItem(product)] });
  }, [product]);
  return null;
}
