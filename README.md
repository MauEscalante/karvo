# Karvo · Tienda online

Tienda de tapones auditivos reutilizables. Next.js 16 (App Router + Cache Components), TypeScript,
Tailwind CSS v4, Zustand (carrito persistido), Motion (ex Framer Motion). Precios en ARS, textos con voseo.

## Correrlo

```bash
npm install
cp .env.example .env.local     # opcional en local
npm run dev                    # http://localhost:3000
npm test                       # tests de precios y quiz (Vitest)
npm run lint
npm run build && npm start     # producción
npm run placeholders           # regenera los SVG de placeholder desde el catálogo
```

Requiere Node 20.9+ (probado con Node 24).

## Estructura

```
app/
  layout.tsx                 fuentes (Space Grotesk + Inter), metadata base, dataLayer
  (shop)/layout.tsx          AnnouncementBar · CampaignBar · Header · CartDrawer · WhatsApp · Footer · CookieBanner
  (shop)/page.tsx            Home
  (shop)/productos/[slug]    Ficha (stock en vivo con Suspense + connection())
  (shop)/situacion/[slug]    Landings SEO por situación
  (shop)/quiz · comparar · ofertas · productos · accesorios · buscar · carrito · cuenta
  (shop)/como-usarlos · envios · cambios-y-devoluciones · garantia · seguimiento
  (shop)/preguntas-frecuentes · nosotros · empresas · arrepentimiento · privacidad · terminos
  (checkout)/checkout        Checkout sin navegación (contacto → envío → pago) + /gracias
  api/                       newsletter · empresas · arrepentimiento · seguimiento · checkout · webhooks/mercadopago
  sitemap.ts · robots.ts
components/
  layout/   AnnouncementBar/CampaignBar (Bars.tsx), Header, MegaMenu, MobileNav, Footer, Newsletter, WhatsAppButton, CookieBanner
  cart/     CartDrawer, FreeShippingBar/QuantityTierBar/TrustBadges (CartBars.tsx), CartParts, CartPageView, CartHydrator
  product/  ProductCard, ColorSwatches, PriceBlock, InstallmentsModal, QuantitySelector, ShippingCalculator,
            ProductGallery, BuyBox (+ StickyAddToBag), ReviewList, CompareTable, ProductSections (IsItForMe, CompareVs…)
  home/     HomeHero, HomeSections (SituationGrid, PacksBanner, SocialProof/UgcWall, CompareTableCompact…)
  quiz/     Quiz
  checkout/ CheckoutFlow, ThankYou
  ui/       primitives (Badge, Stars, botones), Modal, Countdown, FaqAccordion/Breadcrumbs/JsonLd, SimpleForm, ContentPage
data/       config.ts (condiciones comerciales) · products.ts · situations.ts · reviews.ts · faqs.ts · navigation.ts
lib/        pricing.ts (+ test) · quiz.ts (+ test) · cart-store.ts · format.ts · shipping.ts · inventory.ts
            analytics.ts · seo.ts · upsell.ts · media.ts · hooks.ts · payments/
```

## Dónde se cambia cada cosa

| Qué | Dónde |
|---|---|
| % transferencia, cuotas, envío gratis, tramos por cantidad, regalos, garantía | `data/config.ts` |
| Campaña (nombre, fecha de fin real, titular) | `data/config.ts` → `campaign` |
| Productos, precios, colores, stock | `data/products.ts` |
| Situaciones (colores, textos, SEO) | `data/situations.ts` |
| Reseñas (solo reales) | `data/reviews.ts` |
| Fotos | `public/products/README.md` |

Toda la lógica de precios está en `lib/pricing.ts`: la tarjeta, la ficha, el carrito, el checkout y la API
usan las mismas funciones, así el precio es siempre el mismo.

## Pendientes antes de publicar

Buscá `[CONFIRMAR]` y `REEMPLAZAR` en el código:

1. **Fotos reales** y `media.usePlaceholders: false`.
2. **dB de reducción** de cada modelo (`noiseReductionDb`, de la ficha técnica del proveedor).
3. **Precios anteriores reales** (`compareAtPrice`) o borrarlos.
4. **Datos legales**: razón social, CUIT, domicilio, CBU/alias, WhatsApp, redes.
5. **6 cuotas**: confirmar si son sin interés (y el CFT/TEA real si no).
6. **Envíos**: costos y plazos reales (o API de Correo Argentino / Andreani), punto de retiro.
7. **Mercado Pago**: `MP_ACCESS_TOKEN` + implementar el webhook (validar firma, marcar pedido pagado).
8. **Pedidos y stock**: hoy son mock. `lib/inventory.ts` y `app/api/checkout` tienen los TODO.
9. **Reseñas reales** (o integrar Judge.me/Yotpo). El AggregateRating se activa solo.
10. Textos legales (términos, privacidad, garantía) revisados por un profesional.
