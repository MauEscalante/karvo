import { describe, expect, it } from "vitest";
import { pairFor, parseStoredResult, recommend, type QuizAnswers } from "@/lib/quiz";

const base: QuizAnswers = { purpose: "dormir", voices: "no", sleep: "costado", experience: "nunca" };

describe("quiz", () => {
  it("dormir de costado sin voces → Sleep", () => {
    const r = recommend(base);
    expect(r.primaryId).toBe("sleep");
    expect(r.alternativeId).not.toBe("sleep");
    expect(r.reasons.some((x) => x.includes("costado"))).toBe(true);
  });

  it("concentrarme y seguir escuchando voces → Focus", () => {
    expect(recommend({ ...base, purpose: "concentracion", voices: "si", sleep: "na" }).primaryId).toBe("focus");
  });

  it("recitales → Event", () => {
    expect(recommend({ ...base, purpose: "eventos", voices: "depende", sleep: "na" }).primaryId).toBe("event");
  });

  it("para un chico → Kids siempre, con almohadillas como alternativa", () => {
    const r = recommend({ ...base, purpose: "chico", voices: "si", sleep: "na" });
    expect(r.primaryId).toBe("kids");
    expect(r.alternativeId).toBe("almohadillas");
  });

  it("Kids nunca se recomienda para adultos", () => {
    for (const purpose of ["dormir", "concentracion", "eventos", "ruido"] as const) {
      const r = recommend({ ...base, purpose });
      expect(r.primaryId).not.toBe("kids");
      expect(r.alternativeId).not.toBe("kids");
    }
  });

  it("quien usaba espuma recibe el argumento de reutilizable", () => {
    expect(recommend({ ...base, experience: "espuma" }).reasons.join(" ")).toContain("reutilizable");
  });

  it("pack de 2: Sleep se combina con Event", () => {
    expect(pairFor("sleep").secondId).toBe("event");
  });

  it("parsea el resultado guardado y tolera basura", () => {
    expect(parseStoredResult(JSON.stringify(recommend(base)))?.primaryId).toBe("sleep");
    expect(parseStoredResult("{no es json")).toBeNull();
    expect(parseStoredResult(null)).toBeNull();
  });
});
