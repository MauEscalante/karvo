"use client";

import Link from "next/link";
import Script from "next/script";
import { useStorageValue, writeStorage } from "@/lib/hooks";

const KEY = "karvo-consent";
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

/**
 * Aviso de cookies. Google Tag Manager (GA4, píxeles, Clarity) se carga SOLO si la persona acepta.
 * Configurá NEXT_PUBLIC_GTM_ID en .env.local.
 */
export function CookieBanner() {
  const consent = useStorageValue(KEY);

  return (
    <>
      {consent === "granted" && GTM_ID && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
      )}

      {consent === null && <Banner />}
    </>
  );
}

function Banner() {
  // useStorageValue devuelve null en el servidor y antes de hidratar: el banner aparece solo en el cliente.
  return (
    <div role="region" aria-label="Aviso de cookies" className="fixed inset-x-3 bottom-3 z-[55] mx-auto max-w-xl rounded-xl bg-white p-4 shadow-2xl ring-1 ring-black/10 md:left-4 md:mx-0">
      <p className="text-sm">
        Usamos cookies para medir qué funciona en la tienda y mejorarla. Podés aceptarlas o seguir solo con las necesarias.{" "}
        <Link href="/privacidad" className="underline">
          Más info
        </Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => writeStorage(KEY, "granted")} className="min-h-11 flex-1 rounded-btn bg-black px-4 text-sm font-bold text-white">
          Aceptar
        </button>
        <button type="button" onClick={() => writeStorage(KEY, "denied")} className="min-h-11 flex-1 rounded-btn border-2 border-black px-4 text-sm font-bold">
          Solo necesarias
        </button>
      </div>
    </div>
  );
}
