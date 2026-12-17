import { config } from "@/data/config";
import type { ProductImage } from "@/lib/types";

/**
 * Rutas de imágenes.
 *
 * Fotos reales:  /public/products/{slug}/{color}/01.webp … 05.webp
 * Placeholders:  /public/placeholders/products/{slug}/{color}/01.svg … (generados por
 *                `npm run placeholders`).
 *
 * Cuando subas las fotos reales, poné `media.usePlaceholders: false` en data/config.ts.
 * Ver public/products/README.md para los nombres exactos.
 */

const placeholdersOn = () => config.media.usePlaceholders;

export function slugify(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Orden fijo de la galería y qué tiene que mostrar cada foto. */
export const GALLERY_SLOTS = [
  { file: "01", what: "recorte sobre el color de la situación" },
  { file: "02", what: "en uso (lifestyle)" },
  { file: "03", what: "detalle de las almohadillas de silicona" },
  { file: "04", what: "con su estuche" },
  { file: "05", what: "en la mano, para ver el tamaño" },
] as const;

export function productImages(slug: string, colorName: string, productName: string, count = 5): ProductImage[] {
  const color = slugify(colorName);
  return GALLERY_SLOTS.slice(0, count).map((slot) => ({
    src: placeholdersOn()
      ? `/placeholders/products/${slug}/${color}/${slot.file}.svg`
      : `/products/${slug}/${color}/${slot.file}.webp`,
    alt: `${productName} color ${colorName}: ${slot.what}`,
  }));
}

export function lifestyleImage(slug: string, alt: string): ProductImage {
  return {
    src: placeholdersOn() ? `/placeholders/lifestyle/${slug}.svg` : `/lifestyle/${slug}.webp`,
    alt,
  };
}

export function descriptionImage(slug: string, n: number, alt: string): ProductImage {
  const file = String(n).padStart(2, "0");
  return {
    src: placeholdersOn() ? `/placeholders/description/${slug}-${file}.svg` : `/products/${slug}/descripcion/${file}.webp`,
    alt,
  };
}

export function situationImage(slug: string, alt: string): ProductImage {
  return {
    src: placeholdersOn() ? `/placeholders/situations/${slug}.svg` : `/situations/${slug}.webp`,
    alt,
  };
}

/** next/image no optimiza SVG: los placeholders van sin optimizar. */
export function isUnoptimized(src: string): boolean {
  return src.endsWith(".svg");
}
