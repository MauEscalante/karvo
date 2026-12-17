import type { Metadata } from "next";
import { ContentPage, Block } from "@/components/ui/ContentPage";
import { SimpleForm } from "@/components/ui/SimpleForm";

export const metadata: Metadata = {
  title: "Seguí tu pedido",
  description: "Consultá el estado de tu pedido Karvo.",
  alternates: { canonical: "/seguimiento" },
};

export default function TrackingPage() {
  return (
    <ContentPage title="Seguí tu pedido" path="/seguimiento" intro="Ingresá tu número de pedido y el email con el que compraste.">
      <Block title="Consultar estado">
        {/* TODO: conectar con el sistema de pedidos / API del transportista */}
        <SimpleForm
          endpoint="/api/seguimiento"
          leadType="tracking"
          submitLabel="Consultar"
          successTitle="Te enviamos el estado por email"
          successText="Si el pedido ya fue despachado, el email incluye el link de seguimiento del transportista."
          fields={[
            { name: "order", label: "Número de pedido", required: true, inputMode: "numeric" },
            { name: "email", label: "Email", type: "email", inputMode: "email", autoComplete: "email", required: true },
          ]}
        />
      </Block>
      <Block title="Seguimiento directo en el transportista">
        <ul className="list-inside list-disc">
          <li>
            <a href="https://www.correoargentino.com.ar/formularios/e-commerce" target="_blank" rel="noopener noreferrer" className="underline">
              Correo Argentino
            </a>
          </li>
          <li>
            <a href="https://www.andreani.com/#!/informacionEnvio" target="_blank" rel="noopener noreferrer" className="underline">
              Andreani
            </a>
          </li>
        </ul>
      </Block>
    </ContentPage>
  );
}
