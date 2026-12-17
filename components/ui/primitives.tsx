import Image, { type ImageProps } from "next/image";
import clsx from "clsx";
import { Star } from "lucide-react";
import { isUnoptimized } from "@/lib/media";
import { rating as fmtRating, thousands } from "@/lib/format";

/** next/image que deja pasar los placeholders SVG sin optimizar. */
export function ProductImg({ src, alt, ...rest }: Omit<ImageProps, "src"> & { src: string }) {
  return <Image src={src} alt={alt} unoptimized={isUnoptimized(src)} {...rest} />;
}

/** Renderiza **negritas** dentro de un texto plano. */
export function RichText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.startsWith("**") ? (
          <strong key={i} className="font-bold">
            {p.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </span>
  );
}

export function stripBold(text: string): string {
  return text.replace(/\*\*/g, "");
}

type BadgeVariant = "sale" | "promo" | "sticker" | "ship" | "neutral" | "new" | "best";

const badgeStyles: Record<BadgeVariant, string> = {
  sale: "bg-sale text-white",
  promo: "bg-black text-white",
  sticker: "bg-sticker text-black",
  ship: "bg-ship text-white",
  neutral: "bg-white text-black ring-1 ring-black/15",
  new: "bg-white text-black ring-1 ring-black",
  best: "bg-black text-white",
};

export function Badge({
  children,
  variant = "neutral",
  style,
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  style?: React.CSSProperties;
  className?: string;
}) {
  return (
    <span
      style={style}
      className={clsx(
        "inline-flex items-center rounded-[4px] px-1.5 py-0.5 text-[11px] leading-tight font-bold tracking-wide uppercase",
        badgeStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Estrellas + promedio + cantidad. No renderiza nada sin reseñas reales. */
export function Stars({ value, count, size = 14, href }: { value?: number; count?: number; size?: number; href?: string }) {
  if (!value || !count) return null;
  const content = (
    <span className="inline-flex items-center gap-1 text-sm">
      <span className="inline-flex" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} width={size} height={size} className={i <= Math.round(value) ? "fill-black text-black" : "text-black/30"} />
        ))}
      </span>
      <span className="font-semibold">{fmtRating(value)}</span>
      <span className="text-muted">({thousands(count)})</span>
      <span className="sr-only">
        {fmtRating(value)} de 5 estrellas, {count} reseñas
      </span>
    </span>
  );
  return href ? (
    <a href={href} className="hover:underline">
      {content}
    </a>
  ) : (
    content
  );
}

export function SectionTitle({ eyebrow, title, subtitle, className, id }: { eyebrow?: string; title: string; subtitle?: string; className?: string; id?: string }) {
  return (
    <div className={clsx("mb-5 md:mb-7", className)}>
      {eyebrow && <p className="mb-1 text-xs font-bold tracking-widest text-accent-ink uppercase">{eyebrow}</p>}
      <h2 id={id} className="font-display text-2xl leading-tight font-bold md:text-3xl">
        {title}
      </h2>
      {subtitle && <p className="mt-2 max-w-2xl text-muted">{subtitle}</p>}
    </div>
  );
}

/** Chips de medios de pago / envío. Reemplazar por los logos oficiales en /public/payments. */
export function PaymentLogos({ items, className }: { items?: string[]; className?: string }) {
  const list = items ?? ["Mercado Pago", "Visa", "Mastercard", "American Express", "Naranja X", "Transferencia", "Rapipago", "Pago Fácil"];
  return (
    <ul className={clsx("flex flex-wrap gap-1.5", className)} aria-label="Medios de pago">
      {list.map((m) => (
        <li key={m} className="rounded border border-line bg-white px-2 py-1 text-[11px] font-semibold text-black">
          {m}
        </li>
      ))}
    </ul>
  );
}

export const btn = {
  /** CTA principal: naranja Karvo, texto blanco 19px bold (contraste AA para texto grande). */
  primary:
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-btn bg-brand px-5 text-[19px] font-bold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60",
  /** Botón negro para acciones de compra en tarjetas (texto chico con contraste AAA). */
  dark: "inline-flex min-h-11 items-center justify-center gap-2 rounded-btn bg-black px-4 text-[15px] font-bold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-400",
  outline:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-btn border-2 border-black bg-white px-4 text-[15px] font-bold text-black transition-colors hover:bg-black hover:text-white",
  link: "font-semibold underline underline-offset-2 hover:text-accent-ink",
};
