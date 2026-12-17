import Link from "next/link";
import { Container } from "@/components/ui/content";
import { btn } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <Container className="py-20 text-center">
      <p className="font-display text-7xl font-bold">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold">Esta página está en silencio total</h1>
      <p className="mt-2 text-muted">No encontramos lo que buscabas.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className={btn.primary}>
          Ir al inicio
        </Link>
        <Link href="/quiz" className={btn.outline}>
          Encontrá tus tapones
        </Link>
      </div>
    </Container>
  );
}
