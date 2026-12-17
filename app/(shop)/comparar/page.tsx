import { Suspense } from "react";
import type { Metadata } from "next";
import { getProductBySlug, models } from "@/data/products";
import type { Product } from "@/lib/types";
import { CompareTable } from "@/components/product/CompareTable";
import { Container } from "@/components/ui/content";
import { SectionTitle, btn } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Comparar modelos de tapones",
  description: "Compará los tapones Karvo: para qué sirve cada uno, si dejan pasar voces, si sirven para dormir de costado y cuánto salen.",
  alternates: { canonical: "/comparar" },
};

async function CompareDetail({ searchParams }: { searchParams: PageProps<"/comparar">["searchParams"] }) {
  const sp = await searchParams;
  // ?compare=a,b (links desde la ficha) o ?m0=a&m1=b (selector de esta página)
  const raw = typeof sp.compare === "string" ? sp.compare.split(",") : [];
  const a = typeof sp.m0 === "string" ? sp.m0 : raw[0];
  const b = typeof sp.m1 === "string" ? sp.m1 : raw[1];
  const pa = getProductBySlug(a ?? "") ?? models[0];
  const pb = getProductBySlug(b ?? "") ?? models.find((m) => m.id !== pa.id)!;
  return <Detail a={pa} b={pb} />;
}

function Detail({ a, b }: { a: Product; b: Product }) {
  return (
    <>
      <form action="/comparar" className="mb-6 flex flex-wrap items-end gap-3" aria-label="Elegí dos modelos">
        {[a, b].map((p, i) => (
          <label key={i} className="text-sm font-semibold">
            Modelo {i + 1}
            <select name={`m${i}`} defaultValue={p.slug} className="mt-1 block min-h-11 rounded-btn border border-neutral-400 px-3 font-normal">
              {models.map((m) => (
                <option key={m.id} value={m.slug}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
        ))}
        <CompareSubmit />
      </form>
      <CompareTable products={[a, b]} />
    </>
  );
}

function CompareSubmit() {
  return (
    <button type="submit" className={btn.dark}>
      Comparar
    </button>
  );
}

export default function ComparePage({ searchParams }: PageProps<"/comparar">) {
  return (
    <Container className="space-y-14 py-8 md:py-12">
      <div>
        <h1 className="font-display text-4xl font-bold md:text-5xl">Compará los modelos</h1>
        <p className="mt-2 max-w-2xl text-muted">Todos los tapones Karvo lado a lado. ¿Seguís con dudas? Hacé el quiz de 1 minuto.</p>
      </div>

      <section aria-labelledby="all">
        <SectionTitle id="all" title="Todos los modelos" />
        <CompareTable products={models} />
      </section>

      <section aria-labelledby="two">
        <SectionTitle id="two" title="Compará 2 en detalle" />
        <Suspense fallback={<Detail a={models[0]} b={models[1]} />}>
          <CompareDetail searchParams={searchParams} />
        </Suspense>
      </section>
    </Container>
  );
}
