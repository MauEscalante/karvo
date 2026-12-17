/**
 * Catálogo mock de Karvo.
 *
 * ⚠️ Antes de publicar:
 * - noiseReductionDb: REEMPLAZAR CON DATO REAL de la ficha técnica del proveedor (hoy null → no se muestra).
 * - compareAtPrice: tiene que ser el precio REAL que se cobró antes de la promo (DNU 274/2019).
 *   Si no existió un precio anterior, borralo: la tarjeta deja de mostrar el % OFF.
 * - stock: dato de referencia. La ficha lo lee en vivo con getLiveStock() (lib/inventory.ts).
 * - attrs.letsVoicesThrough / sideSleeperFriendly: [CONFIRMAR] con las especificaciones reales.
 * - rating / reviewCount: solo con reseñas reales (hoy vacíos).
 */
import { descriptionImage, lifestyleImage, productImages } from "@/lib/media";
import type { Product, ProductColor } from "@/lib/types";

const EAR_TIPS = ["XS", "S", "M", "L"];

function colors(slug: string, name: string, list: { name: string; hex: string; stock: number }[], count = 5): ProductColor[] {
  return list.map((c) => ({ ...c, images: productImages(slug, c.name, name, count) }));
}

const commonFaqs = {
  envio: {
    q: "¿Cuánto tarda el envío?",
    a: "Despachamos en 24–48 h hábiles. En AMBA llega en 1 a 3 días hábiles y en el resto del país en 3 a 7. Poné tu código postal más arriba y te mostramos la fecha estimada.",
  },
  pago: {
    q: "¿Cómo puedo pagar?",
    a: "Con transferencia (15% OFF), o con Mercado Pago: tarjeta de crédito en 3 cuotas sin interés, débito o efectivo en Rapipago y Pago Fácil.",
  },
  garantia: {
    q: "¿Tiene garantía?",
    a: "Sí. Tenés 30 días para probarlos: si no te sirven, te devolvemos la plata. Sin vueltas.",
  },
  talle: {
    q: "¿Qué talle de almohadilla uso?",
    a: "Vienen los 4 talles (XS, S, M y L) en la caja. Empezá con la M: si sentís que presiona, bajá a S; si no sella o se sale, subí a L. Podés usar un talle distinto en cada oído.",
  },
};

export const products: Product[] = [
  // ───────────────────────────── MODELOS ─────────────────────────────
  {
    id: "sleep",
    slug: "karvo-sleep",
    kind: "model",
    name: "Karvo Sleep",
    tagline: "Por fin, **una noche de sueño entera**",
    shortSubtitle: "Sueño profundo",
    situations: ["dormir", "sensibilidad"],
    price: 24990,
    compareAtPrice: 29990, // precio anterior real [CONFIRMAR]
    noiseReductionDb: null, // REEMPLAZAR CON DATO REAL
    colors: colors("karvo-sleep", "Karvo Sleep", [
      { name: "Noche", hex: "#1B2A4A", stock: 40 },
      { name: "Arena", hex: "#D9C3A5", stock: 25 },
      { name: "Rosa", hex: "#E8B4B8", stock: 8 },
      { name: "Blanco", hex: "#F2F2F2", stock: 0 },
    ]),
    earTipSizes: EAR_TIPS,
    promoLabel: "+1 SET DE ALMOHADILLAS DE REGALO",
    isBestSeller: true,
    benefits: [
      "Dormí de costado: perfil bajo que no hace palanca contra la almohada",
      "Blanditos toda la noche: silicona suave, sin presión",
      "4 talles de almohadillas en la caja: uno te va a quedar perfecto",
      "Reutilizables: se lavan con agua y jabón",
    ],
    whatsInTheBox: ["1 par de tapones Karvo Sleep", "4 talles de almohadillas (XS, S, M, L)", "Estuche de bolsillo", "Guía de uso"],
    perfectFor: [
      { title: "Si te despiertan los ronquidos", text: "Dormí aunque tu pareja ronque.", image: lifestyleImage("sleep-ronquidos", "Pareja durmiendo, ella con tapones Karvo Sleep") },
      { title: "Si dormís de costado", text: "Quedan al ras de la oreja, sin molestar.", image: lifestyleImage("sleep-costado", "Persona durmiendo de costado con Karvo Sleep") },
      { title: "Si viajás seguido", text: "Avión, micro, hotel con ruido: tu noche viaja con vos.", image: lifestyleImage("sleep-viaje", "Persona durmiendo en un avión con Karvo Sleep") },
    ],
    descriptionImages: [
      descriptionImage("karvo-sleep", 1, "Beneficios de Karvo Sleep: perfil bajo, silicona blanda, reutilizable"),
      descriptionImage("karvo-sleep", 2, "Cómo se colocan los tapones Karvo Sleep en 3 pasos"),
      descriptionImage("karvo-sleep", 3, "Qué trae la caja de Karvo Sleep"),
      descriptionImage("karvo-sleep", 4, "Medidas de los tapones y de las almohadillas de Karvo Sleep"),
    ],
    lifestyleImage: lifestyleImage("karvo-sleep", "Persona durmiendo tranquila con tapones Karvo Sleep"),
    faqs: [
      commonFaqs.envio,
      commonFaqs.pago,
      commonFaqs.garantia,
      { q: "¿Sirven para dormir de costado?", a: "Sí, es justamente para lo que están pensados: tienen un perfil bajo que queda dentro de la oreja." },
      commonFaqs.talle,
    ],
    complementaryIds: ["almohadillas", "estuche", "event"],
    attrs: { letsVoicesThrough: "no", sideSleeperFriendly: true, bestFor: "Dormir y bajar todo lo posible" },
  },
  {
    id: "focus",
    slug: "karvo-focus",
    kind: "model",
    name: "Karvo Focus",
    tagline: "Bajá el ruido, **seguí escuchando a la gente**",
    shortSubtitle: "Foco total",
    situations: ["concentracion", "sensibilidad"],
    price: 26990,
    compareAtPrice: 31990, // precio anterior real [CONFIRMAR]
    noiseReductionDb: null, // REEMPLAZAR CON DATO REAL
    colors: colors("karvo-focus", "Karvo Focus", [
      { name: "Salvia", hex: "#8FAE9A", stock: 30 },
      { name: "Grafito", hex: "#3A3A3A", stock: 22 },
      { name: "Hielo", hex: "#CFE3EA", stock: 15 },
    ]),
    earTipSizes: EAR_TIPS,
    benefits: [
      "Seguís escuchando voces: baja el ruido de fondo, no a la gente",
      "Discretos: colores neutros que casi no se ven",
      "Cómodos por horas: silicona blanda y 4 talles",
      "Reutilizables: se lavan con agua y jabón",
    ],
    whatsInTheBox: ["1 par de tapones Karvo Focus", "4 talles de almohadillas (XS, S, M, L)", "Estuche de bolsillo", "Guía de uso"],
    perfectFor: [
      { title: "Si trabajás en oficina abierta", text: "Menos murmullo, más foco.", image: lifestyleImage("focus-oficina", "Persona trabajando en una oficina abierta con Karvo Focus") },
      { title: "Si estudiás con ruido", text: "La obra de al lado ya no es excusa.", image: lifestyleImage("focus-estudio", "Estudiante concentrada con Karvo Focus") },
      { title: "Si el subte te agota", text: "El viaje, un poco más bajito.", image: lifestyleImage("focus-subte", "Persona viajando en subte con Karvo Focus") },
    ],
    descriptionImages: [
      descriptionImage("karvo-focus", 1, "Beneficios de Karvo Focus: baja el ruido y deja pasar voces"),
      descriptionImage("karvo-focus", 2, "Cómo se colocan los tapones Karvo Focus"),
      descriptionImage("karvo-focus", 3, "Qué trae la caja de Karvo Focus"),
    ],
    lifestyleImage: lifestyleImage("karvo-focus", "Persona concentrada en su escritorio con Karvo Focus"),
    faqs: [
      commonFaqs.envio,
      commonFaqs.pago,
      commonFaqs.garantia,
      { q: "¿Sirven para dormir de costado?", a: "Se pueden usar, pero para dormir te recomendamos Karvo Sleep, que tiene un perfil más bajo." },
      commonFaqs.talle,
    ],
    complementaryIds: ["almohadillas", "estuche", "sleep"],
    attrs: { letsVoicesThrough: "si", sideSleeperFriendly: false, bestFor: "Concentrarte sin dejar de escuchar" },
  },
  {
    id: "event",
    slug: "karvo-event",
    kind: "model",
    name: "Karvo Event",
    tagline: "El recital entero, **sin pitido después**",
    shortSubtitle: "Música más clara",
    situations: ["eventos"],
    price: 27990,
    compareAtPrice: 34990, // precio anterior real [CONFIRMAR]
    noiseReductionDb: null, // REEMPLAZAR CON DATO REAL
    colors: colors("karvo-event", "Karvo Event", [
      { name: "Negro", hex: "#111111", stock: 35 },
      { name: "Violeta", hex: "#6E4BD1", stock: 18 },
      { name: "Cristal", hex: "#E6EEF2", stock: 12 },
    ]),
    earTipSizes: EAR_TIPS,
    benefits: [
      "La música se escucha clara, solo que más bajo",
      "Hablás con tus amigos sin gritar",
      "Discretos: casi no se ven puestos",
      "Estuche con llavero: siempre a mano",
    ],
    whatsInTheBox: ["1 par de tapones Karvo Event", "4 talles de almohadillas (XS, S, M, L)", "Estuche con llavero", "Guía de uso"],
    perfectFor: [
      { title: "Si vas a recitales", text: "Disfrutá el show y salí sin zumbido.", image: lifestyleImage("event-recital", "Chica en un recital con Karvo Event") },
      { title: "Si salís a bailar", text: "Toda la noche, sin aturdirte.", image: lifestyleImage("event-boliche", "Amigos en un boliche con Karvo Event") },
      { title: "Si tocás en una banda", text: "Ensayá sin castigar tus oídos.", image: lifestyleImage("event-banda", "Músico ensayando con Karvo Event") },
    ],
    descriptionImages: [
      descriptionImage("karvo-event", 1, "Beneficios de Karvo Event: música clara con menos volumen"),
      descriptionImage("karvo-event", 2, "Cómo se colocan los tapones Karvo Event"),
      descriptionImage("karvo-event", 3, "Qué trae la caja de Karvo Event"),
    ],
    lifestyleImage: lifestyleImage("karvo-event", "Público disfrutando un recital con Karvo Event"),
    faqs: [
      commonFaqs.envio,
      commonFaqs.pago,
      commonFaqs.garantia,
      { q: "¿Sirven para dormir de costado?", a: "No están pensados para dormir. Para eso está Karvo Sleep (y el Pack Dormir + Salir trae los dos)." },
      commonFaqs.talle,
    ],
    complementaryIds: ["estuche", "almohadillas", "sleep"],
    attrs: { letsVoicesThrough: "si", sideSleeperFriendly: false, bestFor: "Recitales, boliches y música" },
  },
  {
    id: "kids",
    slug: "karvo-kids",
    kind: "model",
    name: "Karvo Kids",
    tagline: "Para los **oídos más chiquitos**",
    shortSubtitle: "Talle chico",
    situations: ["chicos"],
    price: 19990,
    noiseReductionDb: null, // REEMPLAZAR CON DATO REAL
    colors: colors("karvo-kids", "Karvo Kids", [
      { name: "Amarillo", hex: "#FFD23F", stock: 28 },
      { name: "Celeste", hex: "#8EC9F0", stock: 20 },
      { name: "Coral", hex: "#FF7A66", stock: 9 },
    ]),
    earTipSizes: ["XXS", "XS", "S"],
    isNew: true,
    benefits: [
      "Talles chicos: XXS, XS y S en la caja",
      "Silicona extra blanda",
      "Colores que les gustan (y que se encuentran si se caen)",
      "Reutilizables: se lavan con agua y jabón",
    ],
    whatsInTheBox: ["1 par de tapones Karvo Kids", "3 talles de almohadillas (XXS, XS, S)", "Estuche", "Guía de uso para adultos"],
    perfectFor: [
      { title: "Si van a un cumpleaños", text: "Globos, gritos y parlantes, más bajito.", image: lifestyleImage("kids-cumple", "Nene en un cumpleaños con Karvo Kids") },
      { title: "Si viajan en avión", text: "Un viaje más tranquilo para todos.", image: lifestyleImage("kids-avion", "Nena en un avión con Karvo Kids") },
      { title: "Si les cuesta la siesta", text: "Menos ruido, más descanso.", image: lifestyleImage("kids-siesta", "Nene durmiendo la siesta con Karvo Kids") },
    ],
    descriptionImages: [
      descriptionImage("karvo-kids", 1, "Beneficios de Karvo Kids: talles chicos y silicona blanda"),
      descriptionImage("karvo-kids", 2, "Cómo se colocan los tapones Karvo Kids (siempre un adulto)"),
    ],
    lifestyleImage: lifestyleImage("karvo-kids", "Nena sonriendo con tapones Karvo Kids"),
    faqs: [
      commonFaqs.envio,
      commonFaqs.pago,
      commonFaqs.garantia,
      { q: "¿Desde qué edad se pueden usar?", a: "[CONFIRMAR con la ficha del proveedor] Siempre con un adulto que los coloque y los saque, y fuera del alcance de los más chiquitos." },
      { q: "¿Qué talle de almohadilla uso?", a: "Empezá con la más chica (XXS) y subí si no sella. Un adulto tiene que verificar que no quede demasiado adentro." },
    ],
    complementaryIds: ["almohadillas", "estuche", "sleep"],
    attrs: { letsVoicesThrough: "parcial", sideSleeperFriendly: true, bestFor: "Chicos: cumpleaños, viajes y siesta" },
  },

  // ─────────────────────────── ACCESORIOS ────────────────────────────
  {
    id: "almohadillas",
    slug: "almohadillas-de-repuesto",
    kind: "accessory",
    name: "Almohadillas de repuesto",
    tagline: "Tus tapones, **como nuevos**",
    shortSubtitle: "Repuesto",
    situations: [],
    price: 6990,
    noiseReductionDb: null,
    colors: colors("almohadillas-de-repuesto", "Almohadillas de repuesto", [{ name: "Transparente", hex: "#E9EEF0", stock: 60 }], 3),
    earTipSizes: EAR_TIPS,
    benefits: ["4 talles (XS, S, M, L)", "Compatibles con todos los modelos adultos", "Se cambian en segundos"],
    whatsInTheBox: ["4 pares de almohadillas (XS, S, M, L)"],
    perfectFor: [],
    descriptionImages: [],
    lifestyleImage: lifestyleImage("almohadillas", "Almohadillas de silicona Karvo en la mano"),
    faqs: [commonFaqs.envio, commonFaqs.pago, { q: "¿Cada cuánto conviene cambiarlas?", a: "Cuando notes que la silicona perdió forma o ya no sella como antes. Depende del uso y de la limpieza." }],
    complementaryIds: ["estuche"],
    attrs: { letsVoicesThrough: "no", sideSleeperFriendly: true, bestFor: "Repuesto para todos los modelos" },
  },
  {
    id: "estuche",
    slug: "estuche",
    kind: "accessory",
    name: "Estuche de viaje",
    tagline: "Tus tapones, **siempre a mano**",
    shortSubtitle: "Viaje",
    situations: [],
    price: 8990,
    noiseReductionDb: null,
    colors: colors("estuche", "Estuche de viaje", [
      { name: "Negro", hex: "#111111", stock: 30 },
      { name: "Arena", hex: "#D9C3A5", stock: 14 },
    ], 3),
    earTipSizes: [],
    benefits: ["Entra en el bolsillo", "Con llavero", "Cierre que no se abre solo"],
    whatsInTheBox: ["1 estuche"],
    perfectFor: [],
    descriptionImages: [],
    lifestyleImage: lifestyleImage("estuche", "Estuche Karvo colgado de un llavero"),
    faqs: [commonFaqs.envio, commonFaqs.pago],
    complementaryIds: ["almohadillas"],
    attrs: { letsVoicesThrough: "no", sideSleeperFriendly: true, bestFor: "Guardar y llevar tus tapones" },
  },

  // ────────────────────────────── PACKS ──────────────────────────────
  {
    id: "pack-pareja",
    slug: "pack-pareja",
    kind: "pack",
    name: "Pack Pareja (2× Karvo Sleep)",
    tagline: "Para que **duerman los dos**",
    shortSubtitle: "Dos Sleep",
    situations: ["dormir"],
    price: 41990,
    // Suma de los precios actuales de 2 Karvo Sleep comprados por separado (2 × 24.990).
    compareAtPrice: 49980,
    noiseReductionDb: null,
    colors: colors("pack-pareja", "Pack Pareja", [
      { name: "Noche + Noche", hex: "#1B2A4A", stock: 15 },
      { name: "Noche + Rosa", hex: "#E8B4B8", stock: 6 },
    ], 3),
    earTipSizes: EAR_TIPS,
    promoLabel: "PACK: AHORRÁS VS. POR SEPARADO",
    benefits: ["2 pares de Karvo Sleep", "Más barato que comprarlos por separado, incluso con el 10% por cantidad", "Supera el envío gratis"],
    whatsInTheBox: ["2 pares de tapones Karvo Sleep", "8 almohadillas (4 talles × 2)", "2 estuches"],
    perfectFor: [],
    descriptionImages: [],
    lifestyleImage: lifestyleImage("pack-pareja", "Pareja durmiendo con dos pares de Karvo Sleep"),
    faqs: [commonFaqs.envio, commonFaqs.pago, commonFaqs.garantia],
    complementaryIds: ["almohadillas", "estuche"],
    attrs: { letsVoicesThrough: "no", sideSleeperFriendly: true, bestFor: "Parejas que quieren dormir bien" },
    packItems: [{ productId: "sleep", qty: 2 }],
  },
  {
    id: "pack-dormir-salir",
    slug: "pack-dormir-salir",
    kind: "pack",
    name: "Pack Dormir + Salir",
    tagline: "Uno para la noche, **otro para la salida**",
    shortSubtitle: "Sleep + Event",
    situations: ["dormir", "eventos"],
    price: 45990,
    // Suma de los precios actuales de Karvo Sleep (24.990) + Karvo Event (27.990).
    compareAtPrice: 52980,
    noiseReductionDb: null,
    colors: colors("pack-dormir-salir", "Pack Dormir + Salir", [{ name: "Noche + Negro", hex: "#1B2A4A", stock: 12 }], 3),
    earTipSizes: EAR_TIPS,
    promoLabel: "PACK: AHORRÁS VS. POR SEPARADO",
    benefits: ["Karvo Sleep + Karvo Event", "Más barato que comprarlos por separado", "Supera el envío gratis"],
    whatsInTheBox: ["1 par de Karvo Sleep", "1 par de Karvo Event", "8 almohadillas (4 talles × 2)", "2 estuches"],
    perfectFor: [],
    descriptionImages: [],
    lifestyleImage: lifestyleImage("pack-dormir-salir", "Karvo Sleep en la mesa de luz y Karvo Event en un recital"),
    faqs: [commonFaqs.envio, commonFaqs.pago, commonFaqs.garantia],
    complementaryIds: ["almohadillas", "estuche"],
    attrs: { letsVoicesThrough: "parcial", sideSleeperFriendly: true, bestFor: "Dormir bien y salir sin aturdirte" },
    packItems: [
      { productId: "sleep", qty: 1 },
      { productId: "event", qty: 1 },
    ],
  },
];

export const models = products.filter((p) => p.kind === "model");
export const accessories = products.filter((p) => p.kind === "accessory");
export const packs = products.filter((p) => p.kind === "pack");

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getComplementary(product: Product): Product[] {
  return product.complementaryIds.map(getProductById).filter((p): p is Product => Boolean(p));
}

export function totalStock(p: Product): number {
  return p.colors.reduce((n, c) => n + c.stock, 0);
}

export function firstAvailableColor(p: Product): string {
  return (p.colors.find((c) => c.stock > 0) ?? p.colors[0]).name;
}
