import type { Metadata } from "next";
import { ThankYou } from "@/components/checkout/ThankYou";

export const metadata: Metadata = { title: "¡Gracias por tu compra!", robots: { index: false } };

export default function ThankYouPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">
      <ThankYou />
    </div>
  );
}
