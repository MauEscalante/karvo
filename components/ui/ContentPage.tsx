import { Breadcrumbs, Container, JsonLd } from "./content";
import { breadcrumbSchema } from "@/lib/seo";

/** Plantilla para páginas informativas (envíos, garantía, nosotros…). */
export function ContentPage({ title, intro, path, children }: { title: string; intro?: string; path: string; children: React.ReactNode }) {
  const crumbs = [
    { name: "Inicio", href: "/" },
    { name: title, href: path },
  ];
  return (
    <Container className="py-8 md:py-12">
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <article className="mx-auto mt-6 max-w-3xl">
        <h1 className="font-display text-4xl font-bold md:text-5xl">{title}</h1>
        {intro && <p className="mt-3 text-lg text-neutral-700">{intro}</p>}
        <div className="prose-karvo mt-8 space-y-6">{children}</div>
      </article>
    </Container>
  );
}

export function Block({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="mb-2 font-display text-2xl font-bold">{title}</h2>
      <div className="space-y-3 text-[16px] leading-relaxed text-neutral-800">{children}</div>
    </section>
  );
}
