import type { Metadata } from "next";
import { config } from "@/data/config";
import { ContentPage, Block } from "@/components/ui/ContentPage";

export const metadata: Metadata = {
  title: "Nosotros",
  description: `Karvo: ${config.claim}. Tapones reutilizables pensados para cada situación.`,
  alternates: { canonical: "/nosotros" },
};

export default function AboutPage() {
  return (
    <ContentPage title="Nosotros" path="/nosotros" intro={`${config.claim}.`}>
      <Block title="Por qué existe Karvo">
        <p>[CONFIRMAR: historia real de la marca] Creemos que cada uno debería poder elegir cuánto ruido deja entrar: para dormir, concentrarse, disfrutar un recital o simplemente pasar el día más tranquilo.</p>
      </Block>
      <Block title="Cómo lo hacemos">
        <p>Tapones reutilizables de silicona, con varios talles de almohadillas y un modelo para cada situación. Menos descartables, más comodidad.</p>
      </Block>
      <Block title="Datos del vendedor">
        <p>
          {config.seller.legalName} · CUIT {config.seller.cuit} · {config.seller.address} · {config.contact.email}
        </p>
      </Block>
    </ContentPage>
  );
}
