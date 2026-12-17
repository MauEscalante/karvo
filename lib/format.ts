/**
 * Formato de precios en pesos argentinos. Un solo lugar para que toda la tienda muestre lo mismo:
 *   ars(24990)      → "$24.990"
 *   arsCents(8330)  → "$8.330,00"
 *
 * Intl con 'es-AR' pone un espacio no separable entre "$" y el número; lo sacamos para que quede
 * "$24.990" como en el resto del e-commerce argentino (y para que no se corte en dos líneas).
 */
const noDecimals = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const withDecimals = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const clean = (s: string) => s.replace(/\$\s|\$ /g, "$").replace(/ /g, " ");

export function ars(amount: number): string {
  return clean(noDecimals.format(amount));
}

export function arsCents(amount: number): string {
  return clean(withDecimals.format(amount));
}

export function pct(n: number): string {
  return `${n.toLocaleString("es-AR", { maximumFractionDigits: 2 })}%`;
}

export function rating(n: number): string {
  return n.toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function thousands(n: number): string {
  return n.toLocaleString("es-AR");
}

/** "par" / "pares" */
export function pares(n: number): string {
  return `${n} ${n === 1 ? "par" : "pares"}`;
}

/** Precio para JSON-LD: sin separadores ni símbolo. */
export function schemaPrice(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}
