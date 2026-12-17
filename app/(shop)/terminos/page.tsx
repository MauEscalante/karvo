import type { Metadata } from "next";
import { config } from "@/data/config";
import { ContentPage, Block } from "@/components/ui/ContentPage";

export const metadata: Metadata = { title: "Términos y condiciones", alternates: { canonical: "/terminos" } };

export default function TermsPage() {
  return (
    <ContentPage title="Términos y condiciones" path="/terminos" intro="[CONFIRMAR con asesoría legal antes de publicar]">
      <Block title="Precios">
        <p>Los precios están expresados en pesos argentinos e incluyen IVA. El precio sin impuestos nacionales se informa en cada producto.</p>
      </Block>
      <Block title="Promociones">
        <p>
          La campaña {config.campaign.name} es válida hasta el {new Intl.DateTimeFormat("es-AR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Argentina/Buenos_Aires" }).format(new Date(config.campaign.endsAt))} (hora de Argentina) o hasta agotar stock. El descuento por transferencia ({config.transferDiscountPct}%) se aplica sobre el
          total de productos. Los descuentos por cantidad aplican sobre los pares de tapones, no sobre accesorios ni packs. [CONFIRMAR condiciones y stock mínimo de la promo]
        </p>
      </Block>
      <Block title="Vendedor">
        <p>
          {config.seller.legalName} · CUIT {config.seller.cuit} · {config.seller.address}
        </p>
      </Block>
    </ContentPage>
  );
}
