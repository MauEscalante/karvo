import { situationImage } from "@/lib/media";
import type { Faq, ProductImage, SituationSlug } from "@/lib/types";

export type Situation = {
  slug: SituationSlug;
  name: string;
  /** Nombre corto para badges ("DORMIR"). */
  badge: string;
  /** Color de la situación. El texto encima usa `ink`, verificado con contraste AA. */
  color: string;
  ink: "#FFFFFF" | "#000000";
  heroTitle: string;
  heroText: string;
  cardText: string;
  image: ProductImage;
  /** Modelos recomendados, por id, en orden de prioridad. */
  recommended: string[];
  seoTitle: string;
  seoDescription: string;
  education: { title: string; body: string }[];
  faqs: Faq[];
};

export const situations: Situation[] = [
  {
    slug: "dormir",
    name: "Dormir",
    badge: "DORMIR",
    color: "#1B2A4A", // azul noche · blanco 14,6:1
    ink: "#FFFFFF",
    heroTitle: "DORMÍ AUNQUE TU PAREJA RONQUE",
    heroText: "Tapones blanditos que no molestan aunque duermas de costado. Ponelos, apagá la luz y listo.",
    cardText: "Ronquidos, vecinos, la avenida a las 3 de la mañana.",
    image: situationImage("dormir", "Persona durmiendo de costado con tapones Karvo"),
    recommended: ["sleep", "focus"],
    seoTitle: "Tapones para dormir reutilizables",
    seoDescription:
      "Tapones auditivos de silicona para dormir: cómodos de costado, reutilizables y con 4 talles de almohadillas. Envío a todo el país y 30 días de garantía.",
    education: [
      {
        title: "¿Por qué uno se despierta con ruido?",
        body: "Mientras dormís, el oído sigue trabajando. Los ruidos repentinos (un ronquido, una moto, un perro) son los que más cortan el sueño, aunque no te acuerdes a la mañana.",
      },
      {
        title: "Qué buscar en un tapón para dormir",
        body: "Que quede al ras de la oreja para apoyar la cabeza de costado, que sea blando y que tenga varios talles para que selle bien sin presionar.",
      },
      {
        title: "Cómo cuidarlos",
        body: "Lavalos con agua tibia y jabón neutro cada tantos días y dejalos secar al aire. Guardalos en el estuche, lejos del calor.",
      },
    ],
    faqs: [
      {
        q: "¿Se caen mientras duermo?",
        a: "Si usás el talle de almohadilla correcto, quedan firmes toda la noche. Probá los 4 talles que vienen en la caja: cada oído es distinto y hasta podés usar un talle diferente en cada uno.",
      },
      {
        q: "¿Voy a escuchar el despertador?",
        a: "Bajan el volumen del ruido, no lo eliminan por completo. La mayoría de las personas escucha la alarma del celular; si tenés el sueño muy pesado, probalo primero un fin de semana.",
      },
      {
        q: "¿Molestan para dormir de costado?",
        a: "Karvo Sleep tiene un perfil bajo pensado para eso: queda dentro de la oreja y no hace palanca contra la almohada.",
      },
    ],
  },
  {
    slug: "concentracion",
    name: "Concentración",
    badge: "CONCENTRACIÓN",
    color: "#1E6B4F", // verde · blanco 6,4:1
    ink: "#FFFFFF",
    heroTitle: "BAJÁ EL RUIDO, SUBÍ EL FOCO",
    heroText: "Para estudiar, trabajar en la oficina abierta o leer en el tren sin perder el hilo.",
    cardText: "Oficina abierta, estudiar, home office con obra al lado.",
    image: situationImage("concentracion", "Persona estudiando en una biblioteca con tapones Karvo"),
    recommended: ["focus", "sleep"],
    seoTitle: "Tapones para concentrarse y estudiar",
    seoDescription:
      "Tapones auditivos para estudiar y trabajar: bajan el ruido de fondo y dejan pasar las voces. Reutilizables, de silicona y con 30 días de garantía.",
    education: [
      {
        title: "El ruido de fondo cansa",
        body: "Conversaciones, teclados, una obra: el cerebro gasta energía en filtrarlos. Bajar ese ruido ayuda a sostener la atención más tiempo.",
      },
      {
        title: "Silencio total o bajar el volumen",
        body: "Para concentrarte suele alcanzar con bajar el volumen general. Así seguís escuchando si alguien te habla.",
      },
    ],
    faqs: [
      {
        q: "¿Voy a escuchar si me hablan?",
        a: "Karvo Focus está pensado para eso: baja el ruido general y deja pasar las voces más claras que un tapón común.",
      },
      {
        q: "¿Se notan puestos?",
        a: "Son discretos y vienen en colores neutros. Desde afuera se ven poco.",
      },
    ],
  },
  {
    slug: "sensibilidad",
    name: "Sensibilidad al ruido",
    badge: "SENSIBILIDAD",
    color: "#FF7A66", // coral · negro 8,2:1
    ink: "#000000",
    heroTitle: "EL MUNDO, UN POCO MÁS BAJITO",
    heroText: "Supermercado, subte, reuniones grandes: bajale el volumen al día a día sin aislarte.",
    cardText: "Subte, supermercado, reuniones con mucha gente.",
    image: situationImage("sensibilidad", "Persona viajando en subte con tapones Karvo"),
    recommended: ["focus", "sleep"],
    seoTitle: "Tapones para sensibilidad al ruido",
    seoDescription:
      "Tapones auditivos reutilizables para el ruido del día a día: subte, supermercado y lugares con mucha gente. Cómodos, discretos y con garantía de 30 días.",
    education: [
      {
        title: "Bajar el volumen, no desconectarse",
        body: "Si los ruidos fuertes te agotan, un tapón que baja el volumen general te deja seguir participando con menos esfuerzo.",
      },
      {
        title: "Consultá con un profesional",
        body: "Los tapones ayudan con la comodidad, pero no tratan ninguna condición. Si la sensibilidad al ruido te afecta mucho, consultá con un profesional de la salud.",
      },
    ],
    faqs: [
      {
        q: "¿Puedo usarlos todo el día?",
        a: "Son de silicona blanda y se pueden usar varias horas. Te recomendamos sacarlos un rato cada tanto y limpiarlos seguido.",
      },
      {
        q: "¿Cuál me conviene?",
        a: "Si querés seguir escuchando a la gente, Karvo Focus. Si buscás bajar todo lo posible, Karvo Sleep.",
      },
    ],
  },
  {
    slug: "eventos",
    name: "Eventos y música",
    badge: "EVENTOS",
    color: "#5B3FA8", // violeta · blanco 7,7:1
    ink: "#FFFFFF",
    heroTitle: "EL RECITAL ENTERO, SIN PITIDO DESPUÉS",
    heroText: "Bajan el volumen sin tapar la música: se escucha más clara y salís sin ese zumbido en los oídos.",
    cardText: "Recitales, boliches, fiestas, partidos.",
    image: situationImage("eventos", "Público en un recital con tapones Karvo"),
    recommended: ["event", "focus"],
    seoTitle: "Tapones para recitales y música",
    seoDescription:
      "Tapones auditivos para recitales y boliches: bajan el volumen sin tapar la música. Reutilizables, discretos y con 30 días de garantía.",
    education: [
      {
        title: "¿Por qué después de un recital hay pitido?",
        body: "Ese zumbido es una señal de que tus oídos estuvieron expuestos a mucho volumen. Bajar el volumen durante el show ayuda a cuidarlos.",
      },
      {
        title: "Música más clara",
        body: "Un tapón para música baja el volumen de forma más pareja entre graves y agudos, así la música no suena \"tapada\".",
      },
    ],
    faqs: [
      {
        q: "¿Voy a escuchar bien la música?",
        a: "Sí: Karvo Event baja el volumen de forma pareja para que la música siga sonando clara, solo que más bajo.",
      },
      {
        q: "¿Puedo hablar con mis amigos?",
        a: "Sí, incluso se entiende mejor la voz cerca tuyo porque baja el ruido de fondo.",
      },
    ],
  },
  {
    slug: "chicos",
    name: "Chicos",
    badge: "CHICOS",
    color: "#FFD23F", // amarillo · negro 14,2:1
    ink: "#000000",
    heroTitle: "PARA LOS OÍDOS MÁS CHIQUITOS",
    heroText: "Talles pequeños y colores que les gustan, para cumpleaños, viajes en avión o la hora de la siesta.",
    cardText: "Cumpleaños, avión, siesta, ruidos fuertes.",
    image: situationImage("chicos", "Nene con tapones Karvo Kids en un cumpleaños"),
    recommended: ["kids"],
    seoTitle: "Tapones para chicos",
    seoDescription:
      "Tapones auditivos para chicos: talles pequeños, silicona blanda y colores divertidos. Reutilizables y con 30 días de garantía.",
    education: [
      {
        title: "Siempre con un adulto",
        body: "Que un adulto los coloque y los saque, y que no queden al alcance de los más chiquitos: son piezas pequeñas.",
      },
      {
        title: "Talles para oídos chicos",
        body: "Karvo Kids trae almohadillas más chicas que los modelos para adultos. Probá primero la más chica.",
      },
    ],
    faqs: [
      {
        q: "¿Desde qué edad?",
        a: "[CONFIRMAR con la ficha del proveedor] Consultá la edad mínima recomendada por el fabricante y usalos siempre con supervisión de un adulto.",
      },
    ],
  },
];

export function getSituation(slug: string): Situation | undefined {
  return situations.find((s) => s.slug === slug);
}

export function situationColor(slug?: SituationSlug): { bg: string; ink: string } {
  const s = slug ? getSituation(slug) : undefined;
  return s ? { bg: s.color, ink: s.ink } : { bg: "#F3F1EE", ink: "#000000" };
}
