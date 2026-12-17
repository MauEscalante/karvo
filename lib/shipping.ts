/**
 * Cotizador de envío MOCK. Reemplazar por la API real del transportista (Correo Argentino,
 * Andreani, OCA) o de un integrador. Los costos y plazos están marcados [CONFIRMAR].
 *
 * Fechas: hora de corte de despacho + días hábiles + feriados nacionales.
 * Usar solo en el cliente (lee la hora actual).
 */
import { config } from "@/data/config";

/** Feriados nacionales (YYYY-MM-DD). [CONFIRMAR] con el calendario oficial de argentina.gob.ar */
export const HOLIDAYS = new Set([
  "2026-12-08",
  "2026-12-25",
  "2027-01-01",
  "2027-02-08",
  "2027-02-09",
  "2027-03-24",
  "2027-03-25",
  "2027-03-26",
  "2027-04-02",
  "2027-05-01",
  "2027-05-25",
  "2027-06-17",
  "2027-06-20",
  "2027-07-09",
  "2027-08-17",
  "2027-10-12",
  "2027-11-20",
  "2027-12-08",
  "2027-12-25",
]);

export type Zone = "caba" | "gba" | "interior";

export type ShippingOption = {
  id: string;
  carrier: string;
  label: string;
  type: "domicilio" | "sucursal" | "retiro";
  cost: number;
  free: boolean;
  minDays: number;
  maxDays: number;
  from: Date;
  to: Date;
};

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function isBusinessDay(d: Date): boolean {
  const day = d.getDay();
  return day !== 0 && day !== 6 && !HOLIDAYS.has(iso(d));
}

export function addBusinessDays(from: Date, n: number): Date {
  const d = new Date(from);
  let added = 0;
  while (added < n) {
    d.setDate(d.getDate() + 1);
    if (isBusinessDay(d)) added++;
  }
  return d;
}

/** Día en que sale el paquete: hoy si es hábil y antes de la hora de corte; si no, el próximo hábil. */
export function dispatchDate(now: Date, cutoffHour = config.dispatchCutoffHour): Date {
  const d = new Date(now);
  if (isBusinessDay(d) && d.getHours() < cutoffHour) return d;
  return addBusinessDays(d, 1);
}

/** Acepta CP de 4 dígitos (1425) o CPA (C1425ABC). Devuelve los 4 dígitos o null. */
export function parsePostalCode(input: string): string | null {
  const s = input.trim().toUpperCase().replace(/\s+/g, "");
  const m = s.match(/^([A-Z])?(\d{4})([A-Z]{3})?$/);
  return m ? m[2] : null;
}

export function zoneFor(cp: string): Zone {
  const n = Number(cp);
  if (n >= 1000 && n <= 1499) return "caba";
  if (n >= 1500 && n <= 1999) return "gba";
  return "interior";
}

export const ZONE_LABEL: Record<Zone, string> = { caba: "CABA", gba: "GBA", interior: "Interior del país" };

// [CONFIRMAR] costos y plazos reales de cada transportista.
const RATES: Record<
  string,
  { carrier: string; label: string; type: ShippingOption["type"]; freeEligible: boolean; byZone: Record<Zone, { cost: number; min: number; max: number }> }
> = {
  "correo-domicilio": {
    carrier: "Correo Argentino",
    label: "Correo Argentino a domicilio",
    type: "domicilio",
    freeEligible: true,
    byZone: { caba: { cost: 4990, min: 2, max: 3 }, gba: { cost: 5490, min: 2, max: 4 }, interior: { cost: 6990, min: 3, max: 7 } },
  },
  "andreani-domicilio": {
    carrier: "Andreani",
    label: "Andreani a domicilio (más rápido)",
    type: "domicilio",
    freeEligible: false,
    byZone: { caba: { cost: 6490, min: 1, max: 2 }, gba: { cost: 6990, min: 1, max: 3 }, interior: { cost: 8490, min: 2, max: 5 } },
  },
  "correo-sucursal": {
    carrier: "Correo Argentino",
    label: "Retiro en sucursal de Correo Argentino",
    type: "sucursal",
    freeEligible: true,
    byZone: { caba: { cost: 3990, min: 2, max: 3 }, gba: { cost: 3990, min: 2, max: 4 }, interior: { cost: 4990, min: 3, max: 7 } },
  },
};

/** [CONFIRMAR] ¿Hay punto de retiro propio? Si no, borrar esta opción. */
const PICKUP = { id: "retiro-karvo", carrier: "Karvo", label: "Retiro en punto Karvo (CABA) [CONFIRMAR dirección]", days: 1 };

export function quoteShipping(cpInput: string, cartTotal: number, now: Date): { cp: string; zone: Zone; options: ShippingOption[] } | null {
  const cp = parsePostalCode(cpInput);
  if (!cp) return null;
  const zone = zoneFor(cp);
  const out = dispatchDate(now);
  const freeByAmount = cartTotal >= config.freeShippingThreshold;

  const options: ShippingOption[] = Object.entries(RATES).map(([id, r]) => {
    const z = r.byZone[zone];
    const free = r.freeEligible && freeByAmount;
    return {
      id,
      carrier: r.carrier,
      label: r.label,
      type: r.type,
      cost: free ? 0 : z.cost,
      free,
      minDays: z.min,
      maxDays: z.max,
      from: addBusinessDays(out, z.min),
      to: addBusinessDays(out, z.max),
    };
  });

  if (zone !== "interior") {
    options.push({
      id: PICKUP.id,
      carrier: PICKUP.carrier,
      label: PICKUP.label,
      type: "retiro",
      cost: 0,
      free: true,
      minDays: PICKUP.days,
      maxDays: PICKUP.days,
      from: addBusinessDays(out, PICKUP.days),
      to: addBusinessDays(out, PICKUP.days),
    });
  }

  return { cp, zone, options };
}

const weekdayFmt = new Intl.DateTimeFormat("es-AR", { weekday: "long" });
const monthFmt = new Intl.DateTimeFormat("es-AR", { month: "long" });

/** "jueves 18" o "jueves 18 de diciembre" (armado a mano: Intl agrega una coma después del día). */
export function formatDay(d: Date, withMonth: boolean): string {
  return `${weekdayFmt.format(d)} ${d.getDate()}${withMonth ? ` de ${monthFmt.format(d)}` : ""}`;
}

/** "Llega el jueves 18 de diciembre" o "Llega entre el jueves 18 y el lunes 22 de diciembre". */
export function deliveryText(from: Date, to: Date, verb = "Llega"): string {
  if (iso(from) === iso(to)) return `${verb} el ${formatDay(from, true)}`;
  const sameMonth = from.getMonth() === to.getMonth();
  return `${verb} entre el ${formatDay(from, !sameMonth)} y el ${formatDay(to, true)}`;
}

/** Clave de localStorage donde se recuerda el CP (ficha → carrito → checkout). */
export const CP_KEY = "karvo-cp";
