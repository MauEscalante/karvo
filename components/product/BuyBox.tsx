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
import { colorStock, PackSelector } from "./PackSelector";
import { useProductColor } from "./ProductContext";
import { QuantitySelector } from "./QuantitySelector";

/** Cuántos pares de cada color hay en el pack, en el orden en que aparecen. */
function countByColor(pairs: string[]): [string, number][] {
  const m = new Map<string, number>();
  for (const c of pairs) m.set(c, (m.get(c) ?? 0) + 1);
  return [...m.entries()];
}

/**
 * Caja de compra: aviso de stock (solo real, ≤ umbral), "Agregar a la bolsa" y barra fija inferior en mobile.
 * - Modelos de tapones: packs (1 / 2 / 4 pares) con un color por par.
 * - Accesorios y packs armados: color + cantidad.
 * `stock` viene en vivo del servidor (getLiveStock); sin él, el botón espera.
 */
export function BuyBox({ product, stock }: { product: Product; stock?: Record<string, number> }) {
  const { color, setColor } = useProductColor();
  const hasTiers = product.kind === "model";
  const [qty, setQty] = useState(1);
  const [pairs, setPairs] = useState<string[]>(() => [color]);
  const [status, setStatus] = useState<"idle" | "adding" | "done">("idle");
  const [showSticky, setShowSticky] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const add = useCart((s) => s.add);
  const open = useCart((s) => s.open);
  const inBag = useCart((s) => s.hydrated && s.lines.some((l) => l.productId === product.id && (hasTiers || l.colorName === color)));

  const pending = stock === undefined;
  const liveStock = (name: string) => stock?.[name] ?? 0;
  const available = liveStock(color);
  const current = product.colors.find((c) => c.name === color) ?? product.colors[0];

  // Modelos: stock por cada color elegido en el pack.
  const pairCounts = countByColor(pairs);
  const over = pending ? undefined : pairCounts.find(([c, n]) => n > liveStock(c));
  const packError = over ? `Solo ${liveStock(over[0]) === 1 ? "queda 1 par" : `quedan ${liveStock(over[0])} pares`} en ${over[0]}. Elegí otro color para el resto.` : null;
  const lowColors = pending ? [] : pairCounts.map(([c]) => c).filter((c) => liveStock(c) > 0 && liveStock(c) <= config.lowStockThreshold);

  const out = !pending && (hasTiers ? product.colors.every((c) => liveStock(c.name) <= 0) : available <= 0);
  const low = !pending && !hasTiers && available > 0 && available <= config.lowStockThreshold;
  const blocked = pending || out || (hasTiers && !!packError);
  const units = hasTiers ? pairs.length : qty;

  /** Cambia el tamaño del pack: conserva los colores elegidos y completa con uno que tenga stock. */
  function onSizeChange(size: number) {
    setPairs((prev) => {
      if (size <= prev.length) return prev.slice(0, size);
      const next = [...prev];
      while (next.length < size) {
        const used = (name: string) => next.filter((c) => c === name).length;
        const last = next[next.length - 1];
        const lastColor = product.colors.find((c) => c.name === last);
        const fill =
          lastColor && colorStock(lastColor, stock) > used(last) ? last : (product.colors.find((c) => colorStock(c, stock) > used(c.name))?.name ?? last);
        next.push(fill);
      }
      return next;
    });
  }

  function onPairColorChange(index: number, name: string) {
    setPairs((prev) => prev.map((c, i) => (i === index ? name : c)));
    setColor(name); // la galería muestra el último color elegido
  }

  // Barra fija: aparece cuando el botón principal sale de la pantalla.
  useEffect(() => {
    const el = buttonRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function onAdd() {
    if (blocked || status === "adding") return;
    setStatus("adding");
    setTimeout(() => {
      if (hasTiers) {
        // Una línea por color; la bolsa se abre una sola vez, con la última.
        pairCounts.forEach(([c, n], i) => add(product.id, c, n, { open: i === pairCounts.length - 1 }));
      } else {
        add(product.id, color, Math.min(qty, available));
      }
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
      hasTiers ? "Sin stock" : "Sin stock en este color"
    ) : (
      "Agregar a la bolsa"
    );

  return (
    <div className="space-y-5">
      {hasTiers ? (
        out ? (
          <NotifyMe productName={product.name} color={color} />
        ) : (
          <PackSelector product={product} pairs={pairs} stock={stock} error={packError} onSizeChange={onSizeChange} onPairColorChange={onPairColorChange} />
        )
      ) : (
        <>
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
            <QuantitySelector price={product.price} qty={qty} onChange={setQty} max={Math.max(1, Math.min(20, available || 20))} />
          )}
        </>
      )}

      {low && (
        <p className="text-sm font-semibold text-sale" role="status">
          Quedan {available} {available === 1 ? "unidad" : "unidades"} en {color}.
        </p>
      )}
      {hasTiers && !packError && lowColors.length > 0 && (
        <p className="text-sm font-semibold text-sale" role="status">
          {lowColors.map((c) => `Quedan ${liveStock(c)} ${liveStock(c) === 1 ? "par" : "pares"} en ${c}.`).join(" ")}
        </p>
      )}

      <div>
        <button ref={buttonRef} type="button" onClick={onAdd} disabled={blocked} className={`${btn.primary} w-full ${status === "done" ? "bg-ship hover:bg-ship" : ""}`}>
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
                  <strong className="text-accent-ink">{ars(transferPrice(hasTiers ? quantityTotal(product.price, units).total : product.price * units))}</strong>{" "}
                  <span className="text-xs text-muted">con transferencia</span>
                </p>
              </div>
              <button type="button" onClick={onAdd} disabled={blocked} className={`${btn.primary} min-h-12 shrink-0 px-4 text-[19px]`}>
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
