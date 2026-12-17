import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductById, products } from "@/data/products";
import { getSituation, situations } from "@/data/situations";
import { breadcrumbSchema, faqSchema } from "@/lib/seo";
import type { Product } from "@/lib/types";
import { ProductGrid } from "@/components/product/ProductCard";
import { Breadcrumbs, Container, FaqAccordion, JsonLd } from "@/components/ui/content";
import { ProductImg, SectionTitle, btn } from "@/components/ui/primitives";

export function generateStaticParams() {
  return situations.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/situacion/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = getSituation(slug);
  if (!s) return {};
  return { title: s.seoTitle, description: s.seoDescription, alternates: { canonical: `/situacion/${s.slug}` } };
}

export default async function SituationPage({ params }: PageProps<"/situacion/[slug]">) {
  const { slug } = await params;
  const s = getSituation(slug);
  if (!s) notFound();

  const recommended = s.recommended.map(getProductById).filter((p): p is Product => Boolean(p));
  const others = products.filter((p) => p.situations.includes(s.slug) && !recommended.includes(p));
  const list = [...recommended, ...others];
  const crumbs = [
    { name: "Inicio", href: "/" },
    { name: s.name, href: `/situacion/${s.slug}` },
  ];

  return (
    <>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqSchema(s.faqs)} />
      <section style={{ backgroundColor: s.color, color: s.ink }}>
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 py-10 md:grid-cols-2 md:px-6 md:py-16">
          <div>
            <p className="mb-2 text-sm font-bold tracking-widest uppercase opacity-90">Tapones para {s.name.toLowerCase()}</p>
            <h1 className="font-display text-4xl leading-[1.05] font-bold md:text-6xl">{s.heroTitle}</h1>
            <p className="mt-4 max-w-lg text-lg">{s.heroText}</p>
            <Link href="/quiz" className={`${btn.primary} mt-6`}>
              Ayudame a elegir
            </Link>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl md:aspect-square">
            <ProductImg src={s.image.src} alt={s.image.alt} fill loading="eager" fetchPriority="high" sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      <Container className="space-y-14 py-8 md:py-12">
        <Breadcrumbs items={crumbs} />

        <section aria-labelledby="models">
          <SectionTitle id="models" title={`Recomendados para ${s.name.toLowerCase()}`} />
          <ProductGrid products={list} />
        </section>

        <section aria-labelledby="edu" className="grid gap-4 md:grid-cols-3">
          <h2 id="edu" className="sr-only">
            Lo que conviene saber
          </h2>
          {s.education.map((e) => (
            <article key={e.title} className="rounded-xl bg-soft p-5">
              <h3 className="font-display text-lg font-bold">{e.title}</h3>
              <p className="mt-2 text-[15px] text-neutral-700">{e.body}</p>
            </article>
          ))}
        </section>

        <section aria-labelledby="sfaq" className="max-w-3xl">
          <SectionTitle id="sfaq" title="Preguntas frecuentes" />
          <FaqAccordion faqs={s.faqs} />
        </section>
      </Container>
    </>
  );
}
