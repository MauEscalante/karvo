/**
 * Quiz "Encontrá tus tapones": 4 preguntas → modelo recomendado + alternativa + por qué.
 * Lógica pura (testeada en quiz.test.ts).
 */

export type QuizAnswers = {
  purpose: "dormir" | "concentracion" | "eventos" | "ruido" | "chico";
  voices: "si" | "no" | "depende";
  sleep: "costado" | "boca-arriba" | "na";
  experience: "nunca" | "espuma" | "silicona";
};

export type QuizQuestion<K extends keyof QuizAnswers = keyof QuizAnswers> = {
  key: K;
  title: string;
  options: { value: QuizAnswers[K]; label: string; icon: string; hint?: string }[];
};

export const QUESTIONS: QuizQuestion[] = [
  {
    key: "purpose",
    title: "¿Para qué los querés?",
    options: [
      { value: "dormir", label: "Dormir", icon: "moon", hint: "Ronquidos, vecinos, ruido de la calle" },
      { value: "concentracion", label: "Concentrarme", icon: "brain", hint: "Estudiar, oficina, home office" },
      { value: "eventos", label: "Recitales y eventos", icon: "music", hint: "Shows, boliches, fiestas" },
      { value: "ruido", label: "Ruido del día a día", icon: "train", hint: "Subte, súper, lugares con gente" },
      { value: "chico", label: "Para un chico", icon: "baby", hint: "Cumpleaños, avión, siesta" },
    ],
  },
  {
    key: "voices",
    title: "¿Querés seguir escuchando voces?",
    options: [
      { value: "si", label: "Sí", icon: "message", hint: "Bajar el ruido pero escuchar a la gente" },
      { value: "no", label: "No, silencio total", icon: "volume-x", hint: "Bajar todo lo posible" },
      { value: "depende", label: "Depende", icon: "shuffle", hint: "Un poco de cada cosa" },
    ],
  },
  {
    key: "sleep",
    title: "¿Cómo dormís?",
    options: [
      { value: "costado", label: "De costado", icon: "bed", hint: "Con la oreja en la almohada" },
      { value: "boca-arriba", label: "Boca arriba", icon: "bed-double" },
      { value: "na", label: "No aplica", icon: "minus", hint: "No los quiero para dormir" },
    ],
  },
  {
    key: "experience",
    title: "¿Ya usaste tapones?",
    options: [
      { value: "nunca", label: "Nunca", icon: "sparkles" },
      { value: "espuma", label: "Sí, de espuma", icon: "cloud" },
      { value: "silicona", label: "Sí, de silicona", icon: "droplet" },
    ],
  },
];

export type QuizResult = {
  primaryId: string;
  alternativeId: string | null;
  reasons: string[];
  answers: QuizAnswers;
};

const MODELS = ["sleep", "focus", "event", "kids"] as const;
type ModelId = (typeof MODELS)[number];

export function scoreModels(a: QuizAnswers): Record<ModelId, number> {
  const s: Record<ModelId, number> = { sleep: 0, focus: 0, event: 0, kids: -100 };

  switch (a.purpose) {
    case "dormir":
      s.sleep += 5;
      s.focus += 1;
      break;
    case "concentracion":
      s.focus += 5;
      s.sleep += 2;
      break;
    case "eventos":
      s.event += 5;
      s.focus += 2;
      break;
    case "ruido":
      s.focus += 4;
      s.sleep += 3;
      break;
    case "chico":
      s.kids = 100;
      break;
  }

  if (a.voices === "si") {
    s.focus += 3;
    s.event += 3;
    s.sleep -= 2;
  } else if (a.voices === "no") {
    s.sleep += 3;
  } else {
    s.focus += 1;
    s.event += 1;
  }

  if (a.sleep === "costado") {
    s.sleep += 3;
    s.focus -= 1;
    s.event -= 1;
  } else if (a.sleep === "boca-arriba") {
    s.sleep += 1;
  }

  return s;
}

const REASON_BY_PURPOSE: Record<ModelId, string> = {
  sleep: "Está pensado para dormir: perfil bajo y silicona blanda toda la noche.",
  focus: "Baja el ruido de fondo para que puedas concentrarte.",
  event: "Baja el volumen sin tapar la música: se escucha clara, solo que más bajo.",
  kids: "Viene en talles chicos (XXS, XS y S) y silicona extra blanda.",
};

export function recommend(a: QuizAnswers): QuizResult {
  const scores = scoreModels(a);
  const ranked = [...MODELS].sort((x, y) => scores[y] - scores[x]);
  const primary = ranked[0];
  const alternative = primary === "kids" ? "almohadillas" : (ranked.find((m) => m !== primary && m !== "kids") ?? null);

  const reasons = [REASON_BY_PURPOSE[primary]];
  if (a.voices === "si" && (primary === "focus" || primary === "event")) reasons.push("Deja pasar las voces: vas a seguir escuchando a la gente.");
  if (a.voices === "no" && primary === "sleep") reasons.push("Es el que más aísla de nuestra línea.");
  if (a.sleep === "costado" && (primary === "sleep" || primary === "kids")) reasons.push("Queda al ras de la oreja: no molesta si dormís de costado.");
  if (a.experience === "espuma") reasons.push("Es reutilizable: chau a comprar tapones de espuma todo el tiempo.");
  if (a.experience === "nunca") reasons.push("Trae varios talles de almohadillas para que encuentres el tuyo.");
  if (primary === "kids") reasons.push("Siempre con un adulto que los coloque y los saque.");

  return { primaryId: primary, alternativeId: alternative, reasons, answers: a };
}

/** Para la oferta "Llevá 2": el segundo par que mejor complementa al recomendado. */
export function pairFor(primaryId: string): { secondId: string; text: string } {
  switch (primaryId) {
    case "sleep":
      return { secondId: "event", text: "uno para dormir y uno para salir" };
    case "event":
      return { secondId: "sleep", text: "uno para salir y uno para dormir" };
    case "focus":
      return { secondId: "sleep", text: "uno para el día y uno para dormir" };
    default:
      return { secondId: primaryId, text: "uno para casa y uno para la mochila" };
  }
}

export const QUIZ_STORAGE_KEY = "karvo-quiz";

export function parseStoredResult(raw: string | null): QuizResult | null {
  if (!raw) return null;
  try {
    const r = JSON.parse(raw) as QuizResult;
    return typeof r?.primaryId === "string" ? r : null;
  } catch {
    return null;
  }
}
