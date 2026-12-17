"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { config } from "@/data/config";
import { getProductBySlug } from "@/data/products";

function waUrl(text: string) {
  return `https://wa.me/${config.contact.whatsapp}?text=${encodeURIComponent(text)}`;
}

function Btn({ href, raised }: { href: string; raised?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`fixed right-4 z-30 grid size-14 place-items-center rounded-full bg-ship text-white shadow-lg transition-transform hover:scale-105 ${raised ? "bottom-24 md:bottom-5" : "bottom-5"}`}
      aria-label="Escribinos por WhatsApp"
    >
      <MessageCircle className="size-7" aria-hidden />
    </a>
  );
}

function RouteAware() {
  const pathname = usePathname();
  const m = pathname.match(/^\/productos\/([^/]+)/);
  const product = m ? getProductBySlug(m[1]) : undefined;
  if (pathname.startsWith("/checkout")) return null;
  const text = product
    ? `Hola! Tengo una consulta sobre ${product.name}: ${new URL(pathname, config.siteUrl)}`
    : "Hola! Tengo una consulta sobre los tapones Karvo.";
  // En la ficha mobile hay una barra fija abajo: el botón sube para no taparla.
  return <Btn href={waUrl(text)} raised={Boolean(product)} />;
}

/** Botón flotante de WhatsApp. En la ficha, el mensaje incluye el modelo y la URL. */
export function WhatsAppButton() {
  return (
    <Suspense fallback={<Btn href={waUrl("Hola! Tengo una consulta sobre los tapones Karvo.")} />}>
      <RouteAware />
    </Suspense>
  );
}
