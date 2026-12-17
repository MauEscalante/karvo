import type { MetadataRoute } from "next";
import { config } from "@/data/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/checkout", "/carrito", "/cuenta", "/buscar", "/api/"] },
    sitemap: new URL("/sitemap.xml", config.siteUrl).toString(),
  };
}
