import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/data/products";
import { situations } from "@/data/situations";
import { slugify } from "@/lib/media";
import { ProductGrid } from "@/components/product/ProductCard";
import { Container } from "@/components/ui/content";
import { btn } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Buscar", robots: { index: false } };

function search(q: string) {
  const terms = slugify(q).split("-").filter(Boolean);
  if (!terms.length) return [];
  return products.filter((p) => {
    const hay = slugify(
      [p.name, p.tagline, p.shortSubtitle, p.attrs.bestFor, ...p.situations, ...p.situations.map((s) => situations.find((x) => x.slug === s)?.name ?? "")].join(" "),
    );
    return terms.every((t) => hay.includes(t));
  });
}

async function Results({ searchParams }: { searchParams: PageProps<"/buscar">["searchParams"] }) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const found = search(q);
  return (
    <>
      <form action="/buscar" role="search" className="flex max-w-xl gap-2">
        <label htmlFor="q" className="sr-only">
          Buscar
        </label>
        <input id="q" name="q" type="search" defaultValue={q} placeholder="Ej: dormir, recital, almohadillas" className="min-h-12 w-full rounded-btn border border-neutral-400 px-3" />
        <button type="submit" className={btn.dark}>
          Buscar
        </button>
      </form>
      {q && (
        <p className="text-muted" aria-live="polite">
          {found.length} {found.length === 1 ? "resultado" : "resultados"} para “{q}”
        </p>
      )}
      {found.length > 0 ? (
        <ProductGrid products={found} />
      ) : (
        q && (
          <div className="rounded-xl bg-soft p-6">
            <p className="font-semibold">No encontramos nada con eso.</p>
            <p className="mt-1 text-muted">Probá con una situación o hacé el quiz de 1 minuto.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {situations.map((s) => (
                <Link key={s.slug} href={`/situacion/${s.slug}`} className="rounded-full px-3 py-2 text-sm font-semibold" style={{ backgroundColor: s.color, color: s.ink }}>
                  {s.name}
                </Link>
              ))}
              <Link href="/quiz" className="rounded-full bg-black px-3 py-2 text-sm font-semibold text-white">
                Hacer el quiz
              </Link>
            </div>
          </div>
        )
      )}
    </>
  );
}

export default function SearchPage({ searchParams }: PageProps<"/buscar">) {
  return (
    <Container className="space-y-6 py-8 md:py-12">
      <h1 className="font-display text-4xl font-bold">Buscar</h1>
      <Suspense fallback={<p className="text-muted">Buscando…</p>}>
        <Results searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
