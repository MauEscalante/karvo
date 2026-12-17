import type { Metadata } from "next";
import { config } from "@/data/config";
import { ars } from "@/lib/format";
import { Block, ContentPage } from "@/components/ui/ContentPage";

export const metadata: Metadata = {
  title: "Envíos",
  description: `Envíos a todo el país con Correo Argentino y Andreani. Gratis superando ${ars(config.freeShippingThreshold)}.`,
  alternates: { canonical: "/envios" },
};

export default function ShippingPage() {
  return (
    <ContentPage title="Envíos" path="/envios" intro={`Enviamos a todo el país. ${config.dispatchText} hábiles.`}>
      <Block title="Envío gratis">
        <p>
          Superando los <strong>{ars(config.freeShippingThreshold)}</strong>, el envío estándar (Correo Argentino a domicilio o a sucursal) es gratis a todo el país.
        </p>
      </Block>
      <Block title="Opciones y plazos">
        <ul className="list-inside list-disc">
          <li>Correo Argentino a domicilio: AMBA 2 a 4 días hábiles; interior 3 a 7.</li>
          <li>Andreani a domicilio (más rápido): AMBA 1 a 3 días hábiles; interior 2 a 5.</li>
          <li>Retiro en sucursal de Correo Argentino.</li>
          <li>Retiro en punto Karvo (CABA) [CONFIRMAR dirección y horarios].</li>
        </ul>
        <p>Los plazos corren desde el despacho. Pedidos confirmados antes de las {config.dispatchCutoffHour} h de un día hábil se despachan ese mismo día o el siguiente. [CONFIRMAR costos y plazos con los transportistas]</p>
      </Block>
      <Block title="Seguimiento">
        <p>Cuando despachamos tu pedido te mandamos el número de seguimiento por email y WhatsApp. También podés consultarlo en <a href="/seguimiento" className="underline">Seguí tu pedido</a>.</p>
      </Block>
    </ContentPage>
  );
}
