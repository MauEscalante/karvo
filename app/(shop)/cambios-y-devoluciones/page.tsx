import type { Metadata } from "next";
import Link from "next/link";
import { config } from "@/data/config";
import { Block, ContentPage } from "@/components/ui/ContentPage";

export const metadata: Metadata = {
  title: "Cambios y devoluciones",
  description: "Cómo cambiar o devolver tus tapones Karvo. Garantía de 30 días y botón de arrepentimiento.",
  alternates: { canonical: "/cambios-y-devoluciones" },
};

export default function ReturnsPage() {
  return (
    <ContentPage title="Cambios y devoluciones" path="/cambios-y-devoluciones">
      <Block title="Cambios">
        <p>¿Querés otro modelo o color? Escribinos dentro de los {config.warrantyDays} días desde la entrega y lo cambiamos. [CONFIRMAR costo del envío del cambio]</p>
      </Block>
      <Block title="Devoluciones">
        <p>
          Con la <Link href="/garantia" className="underline">garantía de {config.warrantyDays} días</Link>, si no te sirven te devolvemos la plata.
        </p>
      </Block>
      <Block title="Arrepentimiento (10 días)">
        <p>
          Tenés 10 días corridos desde que recibís el producto para revocar la compra, sin costo ni explicación (Ley 24.240, art. 34). Iniciá el trámite desde el{" "}
          <Link href="/arrepentimiento" className="underline">
            Botón de arrepentimiento
          </Link>
          .
        </p>
      </Block>
    </ContentPage>
  );
}
