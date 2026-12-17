import type { Metadata } from "next";
import Link from "next/link";
import { ContentPage, Block } from "@/components/ui/ContentPage";
import { btn } from "@/components/ui/primitives";

export const metadata: Metadata = { title: "Mi cuenta", robots: { index: false } };

export default function AccountPage() {
  return (
    <ContentPage title="Mi cuenta" path="/cuenta" intro="Para comprar no necesitás cuenta: podés hacerlo como invitado.">
      <Block title="¿Ya compraste?">
        <p>Consultá el estado de tu pedido con el número que te llegó por email.</p>
        <Link href="/seguimiento" className={btn.dark}>
          Seguí tu pedido
        </Link>
      </Block>
      {/* TODO: login / registro cuando haya backend de clientes. Ofrecer crear la cuenta DESPUÉS de comprar. */}
    </ContentPage>
  );
}
