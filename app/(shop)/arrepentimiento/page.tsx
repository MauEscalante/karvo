import type { Metadata } from "next";
import { ContentPage, Block } from "@/components/ui/ContentPage";
import { SimpleForm } from "@/components/ui/SimpleForm";

export const metadata: Metadata = {
  title: "Botón de arrepentimiento",
  description: "Revocá tu compra dentro de los 10 días corridos desde la entrega (Ley 24.240 y Res. 424/2020).",
  alternates: { canonical: "/arrepentimiento" },
};

export default function RevocationPage() {
  return (
    <ContentPage
      title="Botón de arrepentimiento"
      path="/arrepentimiento"
      intro="Podés revocar tu compra dentro de los 10 días corridos desde que recibiste el producto, sin costo y sin dar explicaciones."
    >
      <Block title="Iniciá el trámite">
        <p className="text-sm text-muted">Al enviar el formulario te damos un código de trámite y te contactamos dentro de las 24 h para coordinar la devolución.</p>
        <SimpleForm
          endpoint="/api/arrepentimiento"
          leadType="revocation"
          submitLabel="Quiero arrepentirme de mi compra"
          successTitle="Recibimos tu pedido de arrepentimiento"
          successText="Guardá este código. Te escribimos dentro de las 24 h para coordinar la devolución y el reintegro."
          fields={[
            { name: "order", label: "Número de pedido", required: true, inputMode: "numeric" },
            { name: "name", label: "Nombre y apellido", required: true, autoComplete: "name" },
            { name: "dni", label: "DNI", required: true, inputMode: "numeric" },
            { name: "email", label: "Email", type: "email", inputMode: "email", autoComplete: "email", required: true },
            { name: "phone", label: "Teléfono", type: "tel", inputMode: "tel", autoComplete: "tel" },
            { name: "reason", label: "Motivo", as: "textarea" },
          ]}
        />
      </Block>
      <Block title="Base legal">
        <p>Ley 24.240 de Defensa del Consumidor, art. 34, y Resolución 424/2020 de la Secretaría de Comercio Interior.</p>
      </Block>
    </ContentPage>
  );
}
