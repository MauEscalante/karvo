import { config } from "./config";
import type { Faq } from "@/lib/types";

export const faqGroups: { title: string; faqs: Faq[] }[] = [
  {
    title: "Compras y pagos",
    faqs: [
      {
        q: "¿Cómo puedo pagar?",
        a: `Con transferencia bancaria (${config.transferDiscountPct}% OFF) o con Mercado Pago: tarjeta de crédito en 3 cuotas sin interés, débito, dinero en cuenta o efectivo en Rapipago y Pago Fácil.`,
      },
      { q: "¿Las cuotas tienen interés?", a: "3 cuotas sin interés con tarjetas de crédito bancarias a través de Mercado Pago. En la ficha de cada producto, en “Ver medios de pago”, tenés el detalle con CFT y TEA." },
      { q: "¿Necesito crear una cuenta?", a: "No. Podés comprar como invitado; solo te pedimos los datos para el envío y la factura." },
      { q: "¿Hacen factura?", a: "Sí, te enviamos la factura por email. [CONFIRMAR tipo de factura]" },
    ],
  },
  {
    title: "Envíos",
    faqs: [
      { q: "¿Hacen envíos a todo el país?", a: "Sí, con Correo Argentino y Andreani, a domicilio o a sucursal." },
      { q: "¿Cuánto tarda?", a: `${config.dispatchText} hábiles. En AMBA llega en 1 a 3 días hábiles y en el resto del país en 3 a 7.` },
      { q: "¿Cuándo es gratis el envío?", a: `Superando los $${config.freeShippingThreshold.toLocaleString("es-AR")} el envío estándar es gratis a todo el país.` },
    ],
  },
  {
    title: "Uso y talles",
    faqs: [
      { q: "¿Qué talle de almohadilla uso?", a: "Vienen 4 talles (XS, S, M, L). Empezá con la M; si presiona, bajá a S; si no sella, subí a L. Podés usar un talle distinto en cada oído." },
      { q: "¿Cómo los limpio?", a: "Con agua tibia y jabón neutro. Dejalos secar al aire y guardalos en el estuche." },
      { q: "¿Cuánto duran?", a: "Son reutilizables. La duración depende del uso y del cuidado; cuando la silicona pierde forma, cambiá las almohadillas." },
      { q: "¿Son un producto médico?", a: "No. Los tapones Karvo ayudan a bajar el ruido y mejorar la comodidad, pero no tratan ninguna condición. Si tenés una molestia auditiva, consultá con un profesional." },
    ],
  },
  {
    title: "Garantía y devoluciones",
    faqs: [
      { q: "¿Qué pasa si no me sirven?", a: `Tenés ${config.warrantyDays} días para probarlos. Si no te sirven, te devolvemos la plata. Sin vueltas.` },
      { q: "¿Cómo me arrepiento de una compra?", a: "Tenés 10 días corridos desde que recibís el producto para revocar la compra (Ley 24.240). Usá el Botón de arrepentimiento al pie de la página." },
    ],
  },
];
