import type { Metadata } from "next";
import { Quiz } from "@/components/quiz/Quiz";
import { Container } from "@/components/ui/content";

export const metadata: Metadata = {
  title: "Encontrá tus tapones (quiz de 1 minuto)",
  description: "Respondé 4 preguntas y te recomendamos los tapones Karvo ideales para dormir, concentrarte, ir a recitales o para chicos.",
  alternates: { canonical: "/quiz" },
};

export default function QuizPage() {
  return (
    <Container className="py-8 md:py-14">
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <h1 className="font-display text-4xl font-bold uppercase md:text-5xl">Encontrá tus tapones</h1>
        <p className="mt-2 text-muted">4 preguntas, 1 minuto. Te decimos cuál te conviene y por qué.</p>
      </div>
      <Quiz />
    </Container>
  );
}
