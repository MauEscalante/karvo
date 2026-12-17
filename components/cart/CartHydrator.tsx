"use client";

import { useEffect } from "react";
import { useCart } from "@/lib/cart-store";

/** Rehidrata el carrito guardado después del primer render (el HTML del servidor y el primer render coinciden). */
export function CartHydrator() {
  useEffect(() => {
    void useCart.persist.rehydrate();
  }, []);
  return null;
}
