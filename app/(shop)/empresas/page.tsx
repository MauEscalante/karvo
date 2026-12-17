import type { Metadata } from "next";
import { ContentPage, Block } from "@/components/ui/ContentPage";
import { SimpleForm } from "@/components/ui/SimpleForm";

export const metadata: Metadata = {
  title: "Empresas y mayoristas",
  description: "Tapones Karvo para empresas, regalos corporativos, hoteles, coworkings y revendedores.",
  alternates: { canonical: "/empresas" },
};

export default function B2BPage() {
  return (
    <ContentPage
      title="Empresas y mayoristas"
      path="/empresas"
      intro="Oficinas abiertas, hoteles, coworkings, regalos corporativos o reventa: armamos una propuesta a medida."
    >
      <Block title="Contanos qué necesitás">
        <SimpleForm
          endpoint="/api/empresas"
          leadType="b2b"
          submitLabel="Pedir propuesta"
          successTitle="¡Gracias!"
          successText="Te respondemos en 1 a 2 días hábiles con precios por volumen."
          fields={[
            { name: "company", label: "Empresa", required: true, autoComplete: "organization" },
            { name: "cuit", label: "CUIT", inputMode: "numeric" },
            { name: "name", label: "Tu nombre", required: true, autoComplete: "name" },
            { name: "email", label: "Email", type: "email", inputMode: "email", autoComplete: "email", required: true },
            { name: "phone", label: "Teléfono", type: "tel", inputMode: "tel", autoComplete: "tel" },
            { name: "type", label: "Tipo de pedido", as: "select", required: true, options: ["Regalo corporativo", "Uso en oficina", "Hotelería", "Reventa / mayorista", "Otro"] },
            { name: "qty", label: "Cantidad aproximada de pares", inputMode: "numeric", required: true },
            { name: "message", label: "Mensaje", as: "textarea" },
          ]}
        />
      </Block>
    </ContentPage>
  );
}
