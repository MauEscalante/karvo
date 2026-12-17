"use client";

import { useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { AnimatePresence, motion } from "motion/react";
import {
  Baby,
  Bed,
  BedDouble,
  Brain,
  Check,
  Cloud,
  Droplet,
  MessageCircle,
  Minus,
  Moon,
  Music,
  RotateCcw,
  Shuffle,
  Sparkles,
  Train,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import { config } from "@/data/config";
import { firstAvailableColor, getProductById } from "@/data/products";
import { situationColor } from "@/data/situations";
import { track } from "@/lib/analytics";
import { useCart } from "@/lib/cart-store";
import { ars } from "@/lib/format";
import { writeStorage } from "@/lib/hooks";
import { cartTotals, transferPrice } from "@/lib/pricing";
import { pairFor, QUESTIONS, QUIZ_STORAGE_KEY, recommend, type QuizAnswers, type QuizResult } from "@/lib/quiz";
import type { Product } from "@/lib/types";
import { ColorSwatches } from "@/components/product/ColorSwatches";
import { PriceBlock } from "@/components/product/PriceBlock";
import { ProductImg, RichText, btn } from "@/components/ui/primitives";

const ICONS: Record<string, LucideIcon> = {
  moon: Moon,
  brain: Brain,
  music: Music,
  train: Train,
  baby: Baby,
  message: MessageCircle,
  "volume-x": VolumeX,
  shuffle: Shuffle,
  bed: Bed,
  "bed-double": BedDouble,
  minus: Minus,
  sparkles: Sparkles,
  cloud: Cloud,
  droplet: Droplet,
};

export function Quiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [result, setResult] = useState<QuizResult | null>(null);

  const q = QUESTIONS[step];
  const value = answers[q?.key];
  const total = QUESTIONS.length;

  function next() {
    if (!value) return;
    if (step < total - 1) return setStep(step + 1);
    const r = recommend(answers as QuizAnswers);
    setResult(r);
    writeStorage(QUIZ_STORAGE_KEY, JSON.stringify(r));
    track("quiz_complete", undefined, { quiz_result: r.primaryId, quiz_alternative: r.alternativeId, ...r.answers });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function restart() {
    setAnswers({});
    setStep(0);
    setResult(null);
  }

  if (result) return <QuizResultView result={result} onRestart={restart} />;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <div className="mb-2 flex justify-between text-sm font-semibold">
          <span>
            Pregunta {step + 1} de {total}
          </span>
          <span className="text-muted">1 minuto</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-soft" role="progressbar" aria-label="Progreso del quiz" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1}>
          <motion.div className="h-full rounded-full bg-brand" animate={{ width: `${((step + 1) / total) * 100}%` }} transition={{ duration: 0.3 }} />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.fieldset key={q.key} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }}>
          <legend className="mb-5 font-display text-3xl font-bold md:text-4xl">{q.title}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {q.options.map((o) => {
              const Icon = ICONS[o.icon] ?? Sparkles;
              const checked = value === o.value;
              return (
                <label
                  key={o.value}
                  className={clsx(
                    "flex min-h-20 cursor-pointer items-center gap-4 rounded-xl border-2 p-4 transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-dormir",
                    checked ? "border-black bg-soft" : "border-line hover:border-black/40",
                  )}
                >
                  <input
                    type="radio"
                    name={q.key}
                    value={o.value}
                    checked={checked}
                    onChange={() => setAnswers((a) => ({ ...a, [q.key]: o.value }))}
                    className="sr-only"
                  />
                  <span className={clsx("grid size-12 shrink-0 place-items-center rounded-full", checked ? "bg-black text-white" : "bg-soft")}>
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <span className="flex-1">
                    <span className="block text-lg font-bold">{o.label}</span>
                    {o.hint && <span className="block text-sm text-muted">{o.hint}</span>}
                  </span>
                  {checked && <Check className="size-5" aria-hidden />}
                </label>
              );
            })}
          </div>
        </motion.fieldset>
      </AnimatePresence>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="min-h-12 px-2 font-semibold underline disabled:invisible">
          Atrás
        </button>
        <button type="button" onClick={next} disabled={!value} className={`${btn.primary} min-w-48`}>
          {step === total - 1 ? "Ver mi recomendación" : "Siguiente"}
        </button>
      </div>
    </div>
  );
}

function ResultCard({ product, highlight }: { product: Product; highlight?: boolean }) {
  const [color, setColor] = useState(() => firstAvailableColor(product));
  const add = useCart((s) => s.add);
  const current = product.colors.find((c) => c.name === color) ?? product.colors[0];
  const out = current.stock <= 0;
  return (
    <div className={clsx("overflow-hidden rounded-2xl border-2", highlight ? "border-black" : "border-line")}>
      <div className={clsx("grid", highlight && "md:grid-cols-2")}>
        <div className="relative aspect-square" style={{ backgroundColor: situationColor(product.situations[0]).bg }}>
          <ProductImg src={current.images[0].src} alt={current.images[0].alt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
        </div>
        <div className="space-y-3 p-5">
          <h3 className="font-display text-2xl font-bold">
            <Link href={`/productos/${product.slug}`} className="hover:underline">
              {product.name}
            </Link>
          </h3>
          <p>
            <RichText text={product.tagline} />
          </p>
          <PriceBlock price={product.price} compareAtPrice={product.compareAtPrice} />
          {product.colors.length > 1 && <ColorSwatches colors={product.colors} value={color} onChange={setColor} size="lg" showName />}
          <button type="button" disabled={out} onClick={() => add(product.id, color, 1)} className={`${highlight ? btn.primary : btn.dark} w-full`}>
            {out ? "Sin stock en este color" : "Agregar a la bolsa"}
          </button>
        </div>
      </div>
    </div>
  );
}

function QuizResultView({ result, onRestart }: { result: QuizResult; onRestart: () => void }) {
  const primary = getProductById(result.primaryId);
  const alt = result.alternativeId ? getProductById(result.alternativeId) : undefined;
  const add = useCart((s) => s.add);
  if (!primary) return null;
  const pair = pairFor(primary.id);
  const second = getProductById(pair.secondId);
  const tier2 = config.quantityDiscounts.find((t) => t.minItems === 2);
  const pairTotal = second ? primary.price + second.price : 0;
  const pairDiscounted = second ? cartTotals([{ product: primary, qty: 1 }, { product: second, qty: 1 }]).total : pairTotal;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="text-center">
        <p className="text-sm font-bold tracking-widest text-accent-ink uppercase">Tu recomendación</p>
        <h2 className="mt-1 font-display text-3xl font-bold md:text-4xl">Te recomendamos {primary.name}</h2>
      </div>

      <ResultCard product={primary} highlight />

      <div className="rounded-xl bg-soft p-5">
        <h3 className="mb-2 font-bold">¿Por qué este?</h3>
        <ul className="space-y-1.5">
          {result.reasons.map((r) => (
            <li key={r} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-ship" aria-hidden /> {r}
            </li>
          ))}
        </ul>
      </div>

      {second && tier2 && (
        <div className="rounded-xl bg-black p-5 text-white md:flex md:items-center md:justify-between md:gap-6">
          <div>
            <p className="font-display text-2xl font-bold">
              Llevá 2 ({pair.text}) con {tier2.pct}% OFF
            </p>
            <p className="mt-1 text-white/85">
              {primary.name} + {second.name}: <s>{ars(pairTotal)}</s> <strong className="text-white">{ars(pairDiscounted)}</strong> · {ars(transferPrice(pairDiscounted))} con transferencia
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              add(primary.id, firstAvailableColor(primary), 1, { open: false });
              add(second.id, firstAvailableColor(second), 1);
            }}
            className={`${btn.primary} mt-4 w-full md:mt-0 md:w-auto`}
          >
            Agregar los 2
          </button>
        </div>
      )}

      {alt && (
        <div>
          <h3 className="mb-3 font-display text-xl font-bold">También te puede servir</h3>
          <div className="max-w-sm">
            <ResultCard product={alt} />
          </div>
        </div>
      )}

      <button type="button" onClick={onRestart} className="mx-auto flex min-h-11 items-center gap-2 font-semibold underline">
        <RotateCcw className="size-4" aria-hidden /> Hacer el quiz de nuevo
      </button>
    </div>
  );
}
