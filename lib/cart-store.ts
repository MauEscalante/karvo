"use client";

import { useMemo } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getProductById } from "@/data/products";
import { toItem, track } from "@/lib/analytics";
import { cartTotals, type PricingLine } from "@/lib/pricing";
import type { Product } from "@/lib/types";

export type CartLine = { key: string; productId: string; colorName: string; qty: number };

type LastAdded = { productId: string; colorName: string; qty: number; at: number };

type CartState = {
  lines: CartLine[];
  isOpen: boolean;
  lastAdded: LastAdded | null;
  /** Cambia en cada agregado para animar el "bump" de la bolsa. */
  bump: number;
  removed: { line: CartLine; index: number } | null;
  hydrated: boolean;

  add: (productId: string, colorName: string, qty?: number, opts?: { open?: boolean }) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  undoRemove: () => void;
  open: () => void;
  close: () => void;
  clear: () => void;
  dismissToast: () => void;
};

const MAX_QTY = 20;
const lineKey = (productId: string, colorName: string) => `${productId}::${colorName}`;

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      isOpen: false,
      lastAdded: null,
      bump: 0,
      removed: null,
      hydrated: false,

      add: (productId, colorName, qty = 1, opts) => {
        const product = getProductById(productId);
        if (!product) return;
        const key = lineKey(productId, colorName);
        const lines = [...get().lines];
        const i = lines.findIndex((l) => l.key === key);
        if (i >= 0) lines[i] = { ...lines[i], qty: Math.min(MAX_QTY, lines[i].qty + qty) };
        else lines.push({ key, productId, colorName, qty: Math.min(MAX_QTY, qty) });
        set((s) => ({
          lines,
          isOpen: opts?.open ?? true,
          lastAdded: { productId, colorName, qty, at: Date.now() },
          bump: s.bump + 1,
          removed: null,
        }));
        track("add_to_cart", { value: product.price * qty, items: [toItem(product, qty, colorName)] });
      },

      setQty: (key, qty) => {
        if (qty <= 0) return get().remove(key);
        set((s) => ({ lines: s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)) }));
      },

      remove: (key) => {
        const lines = get().lines;
        const index = lines.findIndex((l) => l.key === key);
        if (index < 0) return;
        const line = lines[index];
        set({ lines: lines.filter((l) => l.key !== key), removed: { line, index } });
        const product = getProductById(line.productId);
        if (product) track("remove_from_cart", { value: product.price * line.qty, items: [toItem(product, line.qty, line.colorName)] });
      },

      undoRemove: () => {
        const r = get().removed;
        if (!r) return;
        const lines = [...get().lines];
        lines.splice(Math.min(r.index, lines.length), 0, r.line);
        set({ lines, removed: null });
      },

      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false, removed: null }),
      clear: () => set({ lines: [], removed: null }),
      dismissToast: () => set({ lastAdded: null }),
    }),
    {
      name: "karvo-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Solo se persisten las líneas: el resto es estado de la interfaz.
      partialize: (s) => ({ lines: s.lines }),
      // Se rehidrata a mano en CartHydrator (después del primer render) para que el HTML del
      // servidor y el primer render del cliente coincidan.
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
        useCart.setState({ hydrated: true });
      },
    },
  ),
);

export type ResolvedLine = PricingLine & { key: string; colorName: string; product: Product };

/** Líneas con el producto resuelto (descarta productos que ya no existen en el catálogo). */
export function resolveLines(lines: CartLine[]): ResolvedLine[] {
  return lines.flatMap((l) => {
    const product = getProductById(l.productId);
    return product ? [{ key: l.key, colorName: l.colorName, qty: l.qty, product }] : [];
  });
}

/** Totales del carrito calculados con lib/pricing (nunca se guardan: siempre se derivan). */
export function useCartTotals() {
  const lines = useCart((s) => s.lines);
  return useMemo(() => {
    const resolved = resolveLines(lines);
    return { resolved, totals: cartTotals(resolved) };
  }, [lines]);
}

export function useCartCount(): number {
  return useCart((s) => (s.hydrated ? s.lines.reduce((n, l) => n + l.qty, 0) : 0));
}
