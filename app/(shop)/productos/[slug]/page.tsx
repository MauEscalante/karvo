import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Lock, MessageCircle, Share2, ShieldCheck, Truck, Gift, Check, Flame } from "lucide-react";
import { config } from "@/data/config";
import { firstAvailableColor, getComplementary, getProductBySlug, products } from "@/data/products";
import { reviewsFor, ratingSummary } from "@/data/reviews";
import { getSituation } from "@/data/situations";
import { ars } from "@/lib/format";
import { getLiveStock } from "@/lib/inventory";
import { breadcrumbSchema, faqSchema, productSchema } from "@/lib/seo";
import { BuyBox, TrackViewItem } from "@/components/product/BuyBox";
import { CampaignInline } from "@/components/product/CampaignInline";
import { InstallmentsButton } from "@/components/product/InstallmentsModal";
import { PriceBlock } from "@/components/product/PriceBlock";
import { ProductColorProvider } from "@/components/product/ProductContext";
import { ProductGallery } from "@/components/product/ProductGallery";
import { askOnWhatsAppUrl, ComplementaryCarousel, CompareVs, DescriptionImages, IsItForMe, shareOnWhatsAppUrl } from "@/components/product/ProductSections";
import { ReviewList } from "@/components/product/ReviewList";
import { ShippingCalculator } from "@/components/product/ShippingCalculator";
import { Breadcrumbs, Container, FaqAccordion, JsonLd } from "@/components/ui/content";
import { PaymentLogos, RatingBar, RichText, stripBold } from "@/components/ui/primitives";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/productos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  if (!p) return {};
  const desc = `${stripBold(p.tagline)}. ${ars(p.price)} · 3 cuotas sin interés · ${config.transferDiscountPct}% OFF con transferencia · ${config.warrantyDays} días de garantía.`;
  const img = p.colors[0].images[0];
  return {
    title: `${p.name} · ${stripBold(p.tagline)}`,
    description: desc,
    alternates: { canonical: `/productos/${p.slug}` },
    openGraph: { title: p.name, description: desc, images: img.src.endsWith(".svg") ? undefined : [img.src] },
  };
}

/** Stock en vivo (se lee en cada visita) → caja de compra. */
async function LiveBuyBox({ productId }: { productId: string }) {
  const product = products.find((p) => p.id === productId)!;
  const stock = await getLiveStock(productId);
  return <BuyBox product={product} stock={stock} />;
}

export default async function ProductPage({ params }: PageProps<"/productos/[slug]">) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const situation = getSituation(product.situations[0] ?? "");
  const reviews = reviewsFor(product.id);
  const summary = ratingSummary(reviews);
  const gift = config.gifts.find((g) => g.productSlug === product.slug);
  const isModel = product.kind === "model";
  const crumbs = [
    { name: "Inicio", href: "/" },
    situation ? { name: situation.name, href: `/situacion/${situation.slug}` } : { name: product.kind === "accessory" ? "Accesorios" : "Packs y ofertas", href: product.kind === "accessory" ? "/accesorios" : "/ofertas" },
    { name: product.name, href: `/productos/${product.slug}` },
  ];

  return (
    <>
      <JsonLd data={productSchema(product, reviews)} />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqSchema(product.faqs)} />
      <TrackViewItem product={product} />

      <Container className="pt-3 pb-28 md:pt-6 md:pb-16">
        <ProductColorProvider initialColor={firstAvailableColor(product)}>
          <div className="grid gap-6 md:grid-cols-[55fr_45fr] md:gap-10">
            <div className="md:hidden">
              <Breadcrumbs items={crumbs} />
            </div>
            <div className="space-y-5">
              <ProductGallery product={product} />
              {/* Beneficios debajo de la foto */}
              <ul className="space-y-2 rounded-lg bg-soft p-4 text-[15px]">
                {product.benefits.map((b) => (
                  <li key={b} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-ship" aria-hidden />
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:sticky md:top-28 md:self-start">
              <div className="space-y-5">
                <div className="hidden md:block">
                  <Breadcrumbs items={crumbs} />
                </div>
                <div>
                  <h1 className="font-display text-3xl leading-tight font-bold md:text-4xl">{product.name}</h1>
                  <p className="mt-1 text-lg">
                    <RichText text={product.tagline} />
                  </p>
                  {summary && (
                    <div className="mt-3">
                      <RatingBar value={summary.avg} count={summary.count} href="#resenas" verified={reviews.every((r) => r.verified)} />
                    </div>
                  )}
                  {config.demo.soldToday != null && (
                    <p className="mt-3 flex items-center gap-2 text-[15px]">
                      <Flame className="size-5 shrink-0 text-brand" aria-hidden />
                      <span>
                        <strong className="text-accent-ink">+{config.demo.soldToday} personas</strong> compraron hoy
                      </span>
                    </p>
                  )}
                </div>

                {/* En los modelos el precio va en cada pack (PackSelector, dentro de la caja de compra). */}
                {!isModel && (
                  <PriceBlock price={product.price} compareAtPrice={product.compareAtPrice} variant="full" paymentsSlot={<InstallmentsButton amount={product.price} />} />
                )}


              

                {gift && (
                  <p className="flex items-center gap-2 rounded-btn bg-black px-3 py-2 text-sm font-bold text-white">
                    <Gift className="size-4 shrink-0" aria-hidden /> {gift.label.replace(/^\+/, "+")}
                  </p>
                )}

                <p className="flex items-center gap-2 text-sm">
                  <Truck className="size-4 shrink-0 text-ship" aria-hidden />
                  {product.price >= config.freeShippingThreshold ? (
                    <strong className="text-ship">Envío gratis</strong>
                  ) : (
                    <span>
                      <strong>Envío gratis</strong> superando los {ars(config.freeShippingThreshold)}
                    </span>
                  )}
                </p>

                <Suspense fallback={<BuyBox product={product} />}>
                  <LiveBuyBox productId={product.id} />
                </Suspense>

                <div className="space-y-3 rounded-lg bg-soft p-4 text-sm">
                  <p className="flex items-center gap-2">
                    <Lock className="size-4 shrink-0" aria-hidden /> Pago seguro con <strong>Mercado Pago</strong>
                  </p>
                  <PaymentLogos items={["Mercado Pago", "Visa", "Mastercard", "Transferencia"]} />
                  <p className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
                    <span>
                      <strong>{config.warrantyDays} días de garantía:</strong> si no te sirven, te devolvemos la plata. Sin vueltas.{" "}
                      <a href="/garantia" className="underline">
                        Ver política
                      </a>
                    </span>
                  </p>
                </div>

                <ShippingCalculator amount={product.price} />

                <div>
                  <h2 className="mb-1 font-display text-lg font-bold">Preguntas rápidas</h2>
                  <FaqAccordion faqs={product.faqs} />
                </div>

                <div className="flex flex-wrap gap-4 text-sm">
                  <a href={shareOnWhatsAppUrl(product)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline">
                    <Share2 className="size-4" aria-hidden /> Compartir por WhatsApp
                  </a>
                  <a
                    href={askOnWhatsAppUrl(`Hola! Tengo una consulta sobre ${product.name}: ${new URL(`/productos/${product.slug}`, config.siteUrl)}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 font-semibold underline"
                  >
                    <MessageCircle className="size-4" aria-hidden /> Consultanos
                  </a>
                </div>
              </div>
            </div>
          </div>
        </ProductColorProvider>

        <div className="mt-14 space-y-16">
          <IsItForMe product={product} />
          <DescriptionImages product={product} />
          <ComplementaryCarousel products={getComplementary(product)} />
          <ReviewList reviews={reviews} productName={product.name} />
          <CompareVs product={product} />
        </div>
      </Container>

    </>
  );
}
