import { connection } from "next/server";
import { getProductById } from "@/data/products";

/**
 * Stock en vivo para la ficha de producto.
 *
 * `connection()` hace que esto se lea en cada visita (no queda guardado en el build ni en la
 * caché): un "Quedan 8" viejo es escasez falsa aunque alguna vez haya sido cierto.
 *
 * Hoy lee el stock mock de data/products.ts. REEMPLAZAR por la consulta al inventario real
 * (base de datos, ERP, Tiendanube/Shopify API, etc.).
 */
export async function getLiveStock(productId: string): Promise<Record<string, number>> {
  await connection();
  const p = getProductById(productId);
  if (!p) return {};
  return Object.fromEntries(p.colors.map((c) => [c.name, c.stock]));
}
