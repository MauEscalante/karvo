"use client";

import { createContext, useContext, useState } from "react";

type Ctx = { color: string; setColor: (c: string) => void };

const ProductColorContext = createContext<Ctx | null>(null);

/** Comparte el color elegido entre la galería y la caja de compra de la ficha. */
export function ProductColorProvider({ initialColor, children }: { initialColor: string; children: React.ReactNode }) {
  const [color, setColor] = useState(initialColor);
  return <ProductColorContext.Provider value={{ color, setColor }}>{children}</ProductColorContext.Provider>;
}

export function useProductColor(): Ctx {
  const ctx = useContext(ProductColorContext);
  if (!ctx) throw new Error("useProductColor debe usarse dentro de ProductColorProvider");
  return ctx;
}
