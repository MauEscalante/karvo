import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { Faq } from "@/lib/types";

/** JSON-LD seguro (escapa "<" para que no se pueda cerrar el <script>). */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  return (
    <nav aria-label="Migas de pan" className="text-[13px] text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((it, i) => {
          const last = i === items.length - 1;
          return (
            <li key={it.href} className="flex items-center gap-1">
              {last ? (
                <span aria-current="page" className="text-black">
                  {it.name}
                </span>
              ) : (
                <>
                  <Link href={it.href} className="hover:underline">
                    {it.name}
                  </Link>
                  <ChevronRight className="size-3" aria-hidden />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Acordeón de preguntas con <details> nativo: accesible por teclado sin JS. */
export function FaqAccordion({ faqs, className }: { faqs: Faq[]; className?: string }) {
  return (
    <div className={className}>
      {faqs.map((f) => (
        <details key={f.q} className="group border-b border-line">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 font-semibold [&::-webkit-details-marker]:hidden">
            {f.q}
            <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <p className="pb-4 text-[15px] text-neutral-700">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Contenedor de página con ancho máximo y gutter de 16px en mobile. */
export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-4 md:px-6 ${className}`}>{children}</div>;
}
