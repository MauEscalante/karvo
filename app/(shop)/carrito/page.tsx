import type { Metadata } from "next";
import { CartPageView } from "@/components/cart/CartPageView";
import { Container } from "@/components/ui/content";

export const metadata: Metadata = { title: "Tu bolsa", robots: { index: false } };

export default function CartPage() {
  return (
    <Container className="py-8 md:py-12">
      <h1 className="mb-6 font-display text-4xl font-bold">Tu bolsa</h1>
      <CartPageView />
    </Container>
  );
}
