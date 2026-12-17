import type { Metadata } from "next";
import { Block, ContentPage } from "@/components/ui/ContentPage";

export const metadata: Metadata = {
  title: "Cómo usar tus tapones y guía de talles",
  description: "Cómo colocar los tapones Karvo en 3 pasos, cómo elegir el talle de almohadilla y cómo limpiarlos.",
  alternates: { canonical: "/como-usarlos" },
};

const steps = [
  { t: "Elegí el talle", d: "Empezá con la almohadilla M. Tiene que sellar sin presionar." },
  { t: "Abrí el canal", d: "Con la mano contraria, tirá suavemente de la oreja hacia arriba y hacia atrás." },
  { t: "Colocalo girando", d: "Introducí el tapón girándolo un poco hasta que quede firme y cómodo. No lo empujes de más." },
];

export default function HowToPage() {
  return (
    <ContentPage title="Cómo usarlos" path="/como-usarlos" intro="Ponerlos bien hace toda la diferencia. Son 3 pasos y 20 segundos.">
      <Block title="Paso a paso">
        <ol className="grid gap-3 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.t} className="rounded-xl bg-soft p-4">
              <span className="font-display text-3xl font-bold text-accent-ink">{i + 1}</span>
              <p className="mt-1 font-bold">{s.t}</p>
              <p className="text-[15px] text-neutral-700">{s.d}</p>
            </li>
          ))}
        </ol>
      </Block>
      <Block title="Guía de talles" id="talles">
        <p>Cada oído es distinto (¡y hasta podés usar un talle diferente en cada uno!). Los modelos para adultos traen 4 talles; Karvo Kids trae XXS, XS y S.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-[15px]">
            <thead>
              <tr className="border-b-2 border-black">
                <th className="py-2 pr-3">Talle</th>
                <th className="py-2 pr-3">Para quién</th>
                <th className="py-2">Señal de que es el tuyo</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["XS", "Canales auditivos chicos", "Las otras te presionan"],
                ["S", "Canales chicos a medianos", "La M te molesta después de un rato"],
                ["M", "La mayoría de los adultos", "Sella y no la sentís"],
                ["L", "Canales grandes", "La M se sale o no baja el ruido"],
              ].map(([t, w, s]) => (
                <tr key={t} className="border-b border-line">
                  <td className="py-2 pr-3 font-bold">{t}</td>
                  <td className="py-2 pr-3">{w}</td>
                  <td className="py-2">{s}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted">[CONFIRMAR medidas en mm de cada almohadilla con la ficha técnica del proveedor]</p>
      </Block>
      <Block title="Limpieza y cuidado">
        <ul className="list-inside list-disc">
          <li>Lavalos con agua tibia y jabón neutro cada pocos días.</li>
          <li>Dejalos secar al aire antes de guardarlos.</li>
          <li>Guardalos en el estuche, lejos del calor y del sol.</li>
          <li>No los compartas: son de uso personal.</li>
        </ul>
      </Block>
      <Block title="Importante">
        <p>Los tapones Karvo no son un producto médico. Si tenés dolor, molestias o alguna condición auditiva, consultá con un profesional de la salud.</p>
      </Block>
    </ContentPage>
  );
}
