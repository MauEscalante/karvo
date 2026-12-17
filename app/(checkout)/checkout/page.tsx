import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";

export const metadata: Metadata = { title: "Finalizar compra", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-10">
      <h1 className="mb-6 font-display text-3xl font-bold">Finalizar compra</h1>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <CheckoutFlow />
      </Suspense>
    </div>
  );
}
