import type { Metadata } from "next";
import Link from "next/link";
import { config } from "@/data/config";
import { Block, ContentPage } from "@/components/ui/ContentPage";

export const metadata: Metadata = {
  title: `Garantía de ${config.warrantyDays} días`,
  description: `Probá tus tapones Karvo ${config.warrantyDays} días. Si no te sirven, te devolvemos la plata.`,
  alternates: { canonical: "/garantia" },
};

export default function WarrantyPage() {
  return (
    <ContentPage title={`Garantía de ${config.warrantyDays} días`} path="/garantia" intro="Si no te sirven, te devolvemos la plata. Sin vueltas.">
      <Block title="Cómo funciona">
        <ol className="list-inside list-decimal space-y-1">
          <li>Escribinos por WhatsApp o email dentro de los {config.warrantyDays} días corridos desde que recibiste tu pedido, con tu número de pedido.</li>
          <li>Te pasamos cómo enviarnos los tapones (limpios y en su estuche). [CONFIRMAR quién paga el envío de vuelta]</li>
          <li>Cuando los recibimos, te devolvemos el dinero por el mismo medio de pago en un plazo de [CONFIRMAR] días hábiles.</li>
        </ol>
      </Block>
      <Block title="Qué cubre">
        <p>Que no te hayan servido o no te resulten cómodos, y cualquier falla de fabricación. Por higiene, te pedimos que nos los devuelvas lavados. [CONFIRMAR condiciones completas]</p>
      </Block>
      <Block title="Además, tu derecho de arrepentimiento">
        <p>
          Independientemente de esta garantía, la Ley 24.240 te da 10 días corridos desde la entrega para revocar la compra sin dar explicaciones. Podés hacerlo desde el{" "}
          <Link href="/arrepentimiento" className="underline">
            Botón de arrepentimiento
          </Link>
          .
        </p>
      </Block>
    </ContentPage>
  );
}
