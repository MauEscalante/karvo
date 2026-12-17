import type { Metadata } from "next";
import { faqGroups } from "@/data/faqs";
import { faqSchema } from "@/lib/seo";
import { Block, ContentPage } from "@/components/ui/ContentPage";
import { FaqAccordion, JsonLd } from "@/components/ui/content";

export const metadata: Metadata = {
  title: "Preguntas frecuentes",
  description: "Pagos, cuotas, envíos, talles, limpieza, garantía y devoluciones de los tapones Karvo.",
  alternates: { canonical: "/preguntas-frecuentes" },
};

export default function FaqPage() {
  return (
    <ContentPage title="Preguntas frecuentes" path="/preguntas-frecuentes" intro="¿No encontrás tu respuesta? Escribinos por WhatsApp y te respondemos.">
      <JsonLd data={faqSchema(faqGroups.flatMap((g) => g.faqs))} />
      {faqGroups.map((g) => (
        <Block key={g.title} title={g.title}>
          <FaqAccordion faqs={g.faqs} />
        </Block>
      ))}
    </ContentPage>
  );
}
