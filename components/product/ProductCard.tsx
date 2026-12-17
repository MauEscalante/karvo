"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { Check, Loader2 } from "lucide-react";
import { config } from "@/data/config";
import { situationColor, getSituation } from "@/data/situations";
import { firstAvailableColor } from "@/data/products";
import { useCart } from "@/lib/cart-store";
import { discountPct } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { Badge, ProductImg, Stars, btn } from "@/components/ui/primitives";
import { useCampaignLive } from "@/components/ui/Countdown";
import { ColorSwatches } from "./ColorSwatches";
import { PriceBlock } from "./PriceBlock";

type Status = "idle" | "adding" | "done";

/**
 * Tarjeta densa estilo ofertas. Máximo 4 badges sobre la foto, siempre en las mismas posiciones:
 *  ↖ % OFF  ·  ↖ (debajo) promo o tramo  ·  ↗ sticker de campaña  ·  ↙ situación / NUEVO / MÁS VENDIDO
 * "Envío gratis" va junto al precio para no superar los 4.
 */
export function ProductCard({ product, priority = false, sizes }: { product: Product; priority?: boolean; sizes?: string }) {
  const [color, setColor] = useState(() => firstAvailableColor(product));
  const [status, setStatus] = useState<Status>("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const add = useCart((s) => s.add);
  const campaignLive = useCampaignLive();

  const current = product.colors.find((c) => c.name === color) ?? product.colors[0];
  const allOut = product.colors.every((c) => c.stock <= 0);
  const colorOut = current.stock <= 0;
  const off = discountPct(product.price, product.compareAtPrice);
  const { bg } = situationColor(product.situations[0]);
  const situation = getSituation(product.situations[0] ?? "");
  const href = `/productos/${product.slug}`;

  const tierLabel = product.kind === "model" ? config.quantityDiscounts[0]?.label : undefined;
  const secondBadge = product.promoLabel ?? tierLabel;

  function onBuy() {
    if (colorOut || status !== "idle") return;
    setStatus("adding");
    timers.current.push(
      setTimeout(() => {
        add(product.id, current.name, 1);
        setStatus("done");
        timers.current.push(setTimeout(() => setStatus("idle"), 1400));
      }, 350),
    );
  }

  return (
    <article className="group relative flex h-full flex-col bg-white">
      <Link href={href} className="relative block aspect-square overflow-hidden rounded-lg" style={{ backgroundColor: bg }} aria-label={product.name}>
        <ProductImg
          src={current.images[0].src}
          alt={current.images[0].alt}
          fill
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          sizes={sizes ?? "(min-width: 1024px) 25vw, 50vw"}
          className="object-cover transition-opacity duration-300"
        />
        {/* Hover: foto lifestyle (solo con mouse) */}
        <ProductImg
          src={product.lifestyleImage.src}
          alt=""
          fill
          sizes={sizes ?? "(min-width: 1024px) 25vw, 50vw"}
          className="hidden object-cover opacity-0 transition-opacity duration-300 [@media(hover:hover)]:block [@media(hover:hover)]:group-hover:opacity-100"
        />

        {/* ↖ */}
        <div className="absolute top-2 left-2 flex max-w-[70%] flex-col items-start gap-1">
          {off && <Badge variant="sale" className="text-[13px]">-{off}%</Badge>}
          {secondBadge && <Badge variant="promo">{secondBadge}</Badge>}
        </div>

        {/* ↗ sticker de campaña */}
        {campaignLive && (
          <span className="absolute top-1.5 right-1.5 size-14 md:size-16">
            <ProductImg src={config.campaign.badgeImage} alt={`Campaña ${config.campaign.name}`} fill sizes="64px" />
          </span>
        )}

        {/* ↙ */}
        <div className="absolute bottom-2 left-2">
          {product.isBestSeller ? (
            <Badge variant="best">Más vendido</Badge>
          ) : product.isNew ? (
            <Badge variant="new">Nuevo</Badge>
          ) : situation ? (
            <Badge style={{ backgroundColor: situation.color, color: situation.ink, boxShadow: "0 0 0 1px rgba(255,255,255,.6)" }}>{situation.badge}</Badge>
          ) : null}
        </div>

        {allOut && (
          <div className="absolute inset-0 grid place-items-center bg-neutral-500/60">
            <span className="rounded bg-white px-3 py-1 text-sm font-bold">Sin stock</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col px-0.5 pt-2">
        {product.colors.length > 1 && (
          <ColorSwatches colors={product.colors} value={color} onChange={setColor} label={`Color de ${product.name}`} />
        )}
        <h3 className="mt-1 line-clamp-2 text-[15px] leading-snug font-semibold">
          <Link href={href} className="hover:underline">
            {product.name}
          </Link>
        </h3>
        {product.rating && product.reviewCount ? (
          <div className="mt-0.5">
            <Stars value={product.rating} count={product.reviewCount} size={12} />
          </div>
        ) : null}

        <PriceBlock price={product.price} compareAtPrice={product.compareAtPrice} className="mt-1.5 mb-3" />

        <button
          type="button"
          onClick={onBuy}
          disabled={colorOut}
          className={clsx(btn.dark, "mt-auto w-full", status === "done" && "bg-ship hover:bg-ship")}
          aria-live="polite"
        >
          {status === "adding" ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden /> Agregando…
            </>
          ) : status === "done" ? (
            <>
              <Check className="size-4" aria-hidden /> ¡Listo!
            </>
          ) : colorOut ? (
            allOut ? "Sin stock" : "Sin stock en este color"
          ) : (
            "Comprar"
          )}
        </button>
      </div>
    </article>
  );
}

export function ProductGrid({ products, priorityCount = 0 }: { products: Product[]; priorityCount?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}
