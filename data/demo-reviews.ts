/**
 * ⚠️ RESEÑAS DE DEMOSTRACIÓN (trabajo universitario). NO son clientes reales.
 *
 * Sirven solo para mostrar cómo se ve la ficha con reseñas. Se activan con
 * `config.demo.reviews` y quedan fuera del JSON-LD (Google no las ve).
 * Antes de publicar la tienda de verdad: poner `config.demo.reviews = false` y borrar este archivo.
 *
 * 50 reseñas por modelo: 45 de 5★ y 5 de 4★ → promedio 4,9.
 */
import type { Review } from "@/data/reviews";
import type { SituationSlug } from "@/lib/types";

type Row = [author: string, rating: 4 | 5, title: string, body: string];

const ROWS: Row[] = [
  ["Lucía M.", 5, "Los mejores que probé", "Probé varias marcas y estos son por lejos los más cómodos. No se sienten después de un rato."],
  ["Martín G.", 5, "Excelentes", "Llegaron rápido y bien embalados. Reducen muchísimo el ruido sin aislarte del todo."],
  ["Sofía R.", 5, "Súper cómodos", "Tengo oídos chicos y con las almohadillas más chicas me quedaron perfectos."],
  ["Juan P.", 5, "Cambió mi día a día", "No pensé que unos tapones me iban a cambiar tanto. Los uso todos los días."],
  ["Camila F.", 4, "Muy buenos, tardé en acostumbrarme", "Los primeros días me molestaban un poco, después ya ni me acuerdo que los tengo puestos."],
  ["Nicolás B.", 5, "Calidad premium", "Se nota la calidad del material. El estuche es chiquito y entra en cualquier bolsillo."],
  ["Valentina S.", 5, "Recomendadísimos", "Se los recomendé a toda mi familia. Ya compramos tres pares más."],
  ["Tomás L.", 5, "Cumplen lo que prometen", "Bajan el ruido justo lo necesario. Escucho si me hablan pero sin el bullicio de fondo."],
  ["Florencia D.", 5, "Me encantaron", "El color es hermoso y son re discretos. Nadie se da cuenta de que los tengo puestos."],
  ["Agustín V.", 5, "Muy conforme", "Atención por WhatsApp de diez, me ayudaron a elegir el modelo correcto."],
  ["Micaela T.", 5, "Lo mejor que compré este año", "Los uso para todo. Se limpian fácil y no pierden la forma."],
  ["Federico A.", 5, "Excelente relación precio-calidad", "Por lo que cuestan, rinden muchísimo más que los de espuma que tiraba cada semana."],
  ["Julieta C.", 5, "Cómodos de verdad", "No me duelen las orejas aunque los use varias horas seguidas."],
  ["Santiago H.", 4, "Muy buenos", "Funcionan muy bien. Le pondría un cordón opcional para no perderlos, pero igual son geniales."],
  ["Carolina N.", 5, "Llegaron en 2 días", "El envío fue rapidísimo y el producto es tal cual las fotos."],
  ["Matías E.", 5, "Diez puntos", "Fáciles de poner y sacar. Las distintas almohadillas son un golazo."],
  ["Brenda O.", 5, "Ideales", "Justo lo que buscaba. Bajan el ruido sin esa sensación de oído tapado."],
  ["Ignacio K.", 5, "Muy recomendables", "Los compré con dudas y me sorprendieron. Ya pedí otro par de regalo."],
  ["Paula Z.", 5, "Hermosos y efectivos", "Además de funcionar re bien, el diseño es lindo. Vienen en un estuche muy prolijo."],
  ["Diego J.", 5, "Increíbles", "La diferencia es enorme. No vuelvo a los tapones de farmacia."],
  ["Antonella Q.", 5, "Me salvaron", "Vivo en una avenida y por fin tengo un poco de silencio en casa."],
  ["Lautaro I.", 5, "Muy bien", "Calzan perfecto y no se caen. Material suave, nada de plástico duro."],
  ["Rocío W.", 5, "Excelente compra", "Pagué con transferencia y me hicieron el descuento sin problema. Llegó todo perfecto."],
  ["Facundo Y.", 4, "Buenos, cumplen", "Hacen bien su trabajo. Me hubiera gustado algún color más, pero muy conforme."],
  ["Milagros U.", 5, "Me encantan", "Los llevo a todos lados en la cartera. Súper prácticos."],
  ["Gonzalo X.", 5, "De lo mejor", "Hace meses que los uso y siguen como nuevos."],
  ["Belén P.", 5, "Muy cómodos", "Pensé que me iban a molestar pero son re suaves. Los recomiendo."],
  ["Emiliano R.", 5, "Excelente", "Buena calidad, buen precio y buena atención. Nada que reclamar."],
  ["Aldana S.", 5, "Me cambiaron la rutina", "Ahora no salgo sin ellos. Bajan el estrés del ruido un montón."],
  ["Franco M.", 5, "Impecables", "Vinieron con todos los tamaños de almohadillas. Encontré el mío al toque."],
  ["Victoria L.", 5, "Súper recomendables", "Mi pareja me los robó, así que compré otro par. Eso lo dice todo."],
  ["Joaquín F.", 5, "Muy buen producto", "Se nota que están pensados para usar muchas horas."],
  ["Candela B.", 4, "Muy lindos", "Funcionan muy bien. Tardó un día más de lo que decía el envío, pero llegó perfecto."],
  ["Bruno G.", 5, "Diez", "No esperaba tanta diferencia. Los recomiendo con los ojos cerrados."],
  ["Agustina D.", 5, "Excelentes", "La garantía de 30 días me dio confianza para probarlos y no los devuelvo ni loca."],
  ["Thiago C.", 5, "Muy conforme", "Muy cómodos, livianos y discretos."],
  ["Morena V.", 5, "Amor total", "Los uso todos los días. El estuche magnético es re práctico."],
  ["Leandro A.", 5, "Recomendados", "Compré el pack y aproveché el descuento. Excelente."],
  ["Pilar T.", 5, "Los mejores", "Probé de todo y estos son los únicos que me resultaron cómodos."],
  ["Mateo N.", 5, "Muy buenos", "Calidad excelente. Llegaron antes de lo esperado."],
  ["Josefina H.", 5, "Me encantaron", "Re suaves y efectivos. Se los regalé a mi mamá también."],
  ["Bautista E.", 5, "Genial", "Muy fáciles de limpiar y de guardar. Buena compra."],
  ["Abril O.", 4, "Muy buenos", "Me encantan, solo que tuve que probar dos tamaños de almohadilla hasta encontrar el mío."],
  ["Ramiro K.", 5, "Excelente producto", "Los uso a diario y no tengo ninguna queja."],
  ["Catalina I.", 5, "Mejor imposible", "Cumplen con todo lo que dice la página. Muy contenta."],
  ["Ezequiel W.", 5, "Muy recomendables", "La atención post venta fue excelente, respondieron todas mis dudas."],
  ["Renata Y.", 5, "Súper", "Son chiquitos, cómodos y bajan el ruido un montón."],
  ["Hernán U.", 5, "Excelente", "Valen cada peso. Ya es mi segunda compra."],
  ["Guadalupe X.", 5, "Muy felices", "Toda la familia usa los suyos. Los recomiendo."],
  ["Kevin P.", 5, "Diez puntos", "Producto excelente, envío rápido y buena atención."],
];

const MODELS: { productId: string; situation: SituationSlug }[] = [
  { productId: "sleep", situation: "dormir" },
  { productId: "focus", situation: "concentracion" },
  { productId: "event", situation: "eventos" },
  { productId: "kids", situation: "chicos" },
];

/** Fecha de demo: una cada ~5 días hacia atrás desde el 10/12/2026 (estable entre builds). */
const dateFor = (i: number) => new Date(Date.UTC(2026, 11, 10) - i * 5 * 86_400_000).toISOString().slice(0, 10);

export const demoReviews: Review[] = MODELS.flatMap(({ productId, situation }, m) =>
  ROWS.map(([, rating, title, body], i) => ({
    id: `demo-${productId}-${i + 1}`,
    productId,
    // Cada modelo arranca en otro punto de la lista, para que no se vean idénticas.
    author: ROWS[(i + m * 13) % ROWS.length][0],
    rating,
    title,
    body,
    situation,
    date: dateFor((i + m * 3) % ROWS.length),
    verified: true,
    demo: true,
  })),
);
