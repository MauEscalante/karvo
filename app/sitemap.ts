import type { MetadataRoute } from "next";
import { config } from "@/data/config";
import { products } from "@/data/products";
import { situations } from "@/data/situations";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (p: string) => new URL(p, config.siteUrl).toString();
  const staticPages = [
    "/",
    "/productos",
    "/ofertas",
    "/quiz",
    "/comparar",
    "/accesorios",
    "/como-usarlos",
    "/envios",
    "/cambios-y-devoluciones",
    "/garantia",
    "/preguntas-frecuentes",
    "/nosotros",
    "/empresas",
    "/arrepentimiento",
    "/seguimiento",
    "/terminos",
    "/privacidad",
  ];
  return [
    ...staticPages.map((p) => ({ url: url(p), changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.6 })),
    ...situations.map((s) => ({ url: url(`/situacion/${s.slug}`), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...products.map((p) => ({ url: url(`/productos/${p.slug}`), changeFrequency: "daily" as const, priority: 0.9 })),
  ];
}
