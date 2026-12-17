"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { situationColor } from "@/data/situations";
import { discountPct } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { Badge, ProductImg } from "@/components/ui/primitives";
import { useProductColor } from "./ProductContext";

/**
 * Galería: primera foto sobre el color de la situación, después lifestyle, almohadillas, estuche y
 * escala. Misma proporción (1:1) en todas. Las versiones mobile y desktop quedan lazy + fetchPriority=high
 * (patrón de Next para art direction): así se descarga solo la visible. Desktop: miniaturas a la izquierda + lightbox con zoom.
 * Mobile: carrusel con scroll-snap y puntos. Video (si hay) con preload="none" y poster.
 */
export function ProductGallery({ product }: { product: Product }) {
  const { color } = useProductColor();
  const current = product.colors.find((c) => c.name === color) ?? product.colors[0];
  const images = current.images;
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const { bg } = situationColor(product.situations[0]);
  const off = discountPct(product.price, product.compareAtPrice);
  const idx = Math.min(active, images.length - 1);

  function onScroll() {
    const el = rowRef.current;
    if (!el) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  }

  function goTo(i: number) {
    setActive(i);
    rowRef.current?.scrollTo({ left: i * (rowRef.current?.clientWidth ?? 0), behavior: "smooth" });
  }

  const badges = (
    <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-col items-start gap-1">
      {off && <Badge variant="sale" className="text-sm">-{off}%</Badge>}
      {product.promoLabel && <Badge variant="promo">{product.promoLabel}</Badge>}
    </div>
  );

  return (
    <div>
      {/* Mobile: carrusel */}
      <div className="relative md:hidden">
        {badges}
        <div ref={rowRef} onScroll={onScroll} className="snap-row flex overflow-x-auto" aria-label="Fotos del producto" role="region">
          {images.map((img, i) => (
            <div key={img.src} className="relative aspect-square w-full shrink-0" style={{ backgroundColor: i === 0 ? bg : "#F3F1EE" }}>
              <ProductImg src={img.src} alt={img.alt} fill fetchPriority={i === 0 ? "high" : undefined} sizes="100vw" className="object-cover" />
            </div>
          ))}
          {product.video && (
            <div className="relative aspect-square w-full shrink-0 bg-black">
              <video src={product.video.src} poster={product.video.poster} preload="none" muted playsInline controls className="size-full object-cover" />
            </div>
          )}
        </div>
        <div className="mt-2 flex justify-center gap-1.5" aria-hidden>
          {images.map((img, i) => (
            <button key={img.src} type="button" tabIndex={-1} onClick={() => goTo(i)} className={clsx("h-2 rounded-full transition-all", i === idx ? "w-6 bg-black" : "w-2 bg-black/25")} />
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          Foto {idx + 1} de {images.length}
        </p>
      </div>

      {/* Desktop: miniaturas + foto principal */}
      <div className="hidden gap-3 md:flex">
        <ul className="flex w-20 shrink-0 flex-col gap-2" aria-label="Miniaturas">
          {images.map((img, i) => (
            <li key={img.src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Ver foto ${i + 1}: ${img.alt}`}
                aria-current={i === idx}
                className={clsx("relative block aspect-square w-full overflow-hidden rounded-md ring-offset-2", i === idx ? "ring-2 ring-black" : "ring-1 ring-line hover:ring-black/40")}
                style={{ backgroundColor: i === 0 ? bg : "#F3F1EE" }}
              >
                <ProductImg src={img.src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
        <div className="relative flex-1">
          {badges}
          <button
            type="button"
            onClick={() => setLightbox(true)}
            className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-lg"
            style={{ backgroundColor: idx === 0 ? bg : "#F3F1EE" }}
            aria-label="Ampliar foto"
          >
            <ProductImg src={images[idx].src} alt={images[idx].alt} fill fetchPriority="high" sizes="(min-width: 1280px) 600px, 50vw" className="object-cover" />
            <span className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-white/90 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden>
              <ZoomIn className="size-5" />
            </span>
          </button>
          {product.video && (
            <video src={product.video.src} poster={product.video.poster} preload="none" muted playsInline controls className="mt-3 aspect-square w-full rounded-lg bg-black object-cover" />
          )}
        </div>
      </div>

      {/* Lightbox con zoom */}
      <Modal open={lightbox} onClose={() => setLightbox(false)} title={`${product.name} · ${current.name}`} wide>
        <div className="relative">
          <div
            className={clsx("relative aspect-square w-full overflow-hidden rounded-lg", zoom ? "cursor-zoom-out" : "cursor-zoom-in")}
            style={{ backgroundColor: idx === 0 ? bg : "#F3F1EE" }}
            onClick={(e) => {
              if (zoom) return setZoom(null);
              const r = e.currentTarget.getBoundingClientRect();
              setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
            onMouseMove={(e) => {
              if (!zoom) return;
              const r = e.currentTarget.getBoundingClientRect();
              setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
          >
            <ProductImg
              src={images[idx].src}
              alt={images[idx].alt}
              fill
              sizes="(min-width: 768px) 768px, 100vw"
              className="object-cover transition-transform duration-200"
              style={zoom ? { transform: "scale(2.2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <button type="button" onClick={() => (setZoom(null), setActive((idx - 1 + images.length) % images.length))} className="grid size-11 place-items-center rounded-full border border-line" aria-label="Foto anterior">
              <ChevronLeft aria-hidden />
            </button>
            <span className="text-sm text-muted">
              {idx + 1} / {images.length} · Tocá la foto para hacer zoom
            </span>
            <button type="button" onClick={() => (setZoom(null), setActive((idx + 1) % images.length))} className="grid size-11 place-items-center rounded-full border border-line" aria-label="Foto siguiente">
              <ChevronRight aria-hidden />
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
