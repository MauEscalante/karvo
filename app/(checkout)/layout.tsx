import Link from "next/link";
import { Lock, MessageCircle } from "lucide-react";
import { config } from "@/data/config";
import { CartHydrator } from "@/components/cart/CartHydrator";

/** Checkout despojado: sin menú ni banners que saquen de la compra. */
export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
          <Link href="/" className="font-display text-2xl font-bold" aria-label="Karvo, volver a la tienda">
            KARVO<span className="text-brand">.</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden items-center gap-1.5 font-semibold sm:flex">
              <Lock className="size-4" aria-hidden /> Compra segura
            </span>
            <a
              href={`https://wa.me/${config.contact.whatsapp}?text=${encodeURIComponent("Hola! Tengo una duda con mi compra.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center gap-1.5 font-semibold underline"
            >
              <MessageCircle className="size-4" aria-hidden /> ¿Dudas? WhatsApp
            </a>
          </div>
        </div>
      </header>
      <main id="contenido" className="flex-1 bg-soft">
        {children}
      </main>
      <footer className="border-t border-line bg-white py-4 text-center text-xs text-muted">
        {config.seller.legalName} · CUIT {config.seller.cuit} ·{" "}
        <Link href="/arrepentimiento" className="underline">
          Botón de arrepentimiento
        </Link>{" "}
        ·{" "}
        <Link href="/garantia" className="underline">
          Garantía de {config.warrantyDays} días
        </Link>
      </footer>
      <CartHydrator />
    </>
  );
}
