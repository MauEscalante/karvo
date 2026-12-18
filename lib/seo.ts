import { config } from "@/data/config";
import { ratingSummary, type Review } from "@/data/reviews";
import { schemaPrice } from "@/lib/format";
import type { Faq, Product } from "@/lib/types";

const abs = (path: string) => new URL(path, config.siteUrl).toString();

/**
 * Product + Offer. AggregateRating SOLO si hay reseñas reales (si no, Google lo toma como reseña
 * falsa y además es engañoso para el cliente).
 */
export function productSchema(p: Product, reviews: Review[], stockByColor?: Record<string, number>) {
  // Las reseñas de demostración nunca se publican como datos estructurados.
  const summary = ratingSummary(reviews.filter((r) => !r.demo));
  const inStock = stockByColor ? Object.values(stockByColor).some((n) => n > 0) : p.colors.some((c) => c.stock > 0);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.tagline.replace(/\*\*/g, ""),
    sku: p.id,
    brand: { "@type": "Brand", name: config.brand },
    image: p.colors.flatMap((c) => c.images.map((i) => abs(i.src))).slice(0, 8),
    offers: {
      "@type": "Offer",
      url: abs(`/productos/${p.slug}`),
      priceCurrency: config.currency,
      price: schemaPrice(p.price),
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: config.brand },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "AR" },
        freeShippingThreshold: {
          "@type": "MonetaryAmount",
          value: schemaPrice(config.freeShippingThreshold),
          currency: config.currency,
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "AR",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: config.warrantyDays,
      },
    },
    ...(summary
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: summary.avg,
            reviewCount: summary.count,
          },
        }
      : {}),
  };
}

export function breadcrumbSchema(items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.href) })),
  };
}

export function faqSchema(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs
      .filter((f) => !f.a.includes("[CONFIRMAR"))
      .map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: config.brand,
    url: config.siteUrl,
    sameAs: [config.contact.instagram, config.contact.tiktok],
  };
}
