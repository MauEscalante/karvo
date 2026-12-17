import type { Metadata } from "next";
import { config } from "@/data/config";
import { ContentPage, Block } from "@/components/ui/ContentPage";

export const metadata: Metadata = { title: "Política de privacidad", alternates: { canonical: "/privacidad" } };

export default function PrivacyPage() {
  return (
    <ContentPage title="Política de privacidad" path="/privacidad" intro="[CONFIRMAR con asesoría legal antes de publicar]">
      <Block title="Qué datos juntamos">
        <p>Los que nos das al comprar (nombre, email, teléfono, DNI, dirección) y, si aceptás las cookies, datos de navegación anónimos para medir y mejorar la tienda.</p>
      </Block>
      <Block title="Para qué los usamos">
        <p>Para procesar y enviar tu pedido, emitir la factura, responder consultas y, si te suscribís, mandarte novedades. No vendemos tus datos.</p>
      </Block>
      <Block title="Tus derechos">
        <p>
          Podés pedir acceso, rectificación o supresión de tus datos escribiendo a {config.contact.email} (Ley 25.326). La Agencia de Acceso a la Información Pública es el órgano de control.
        </p>
      </Block>
    </ContentPage>
  );
}
