import { describe, expect, it } from "vitest";
import { isNearDuplicate, normalizeQuestionText, textualSimilarity, validateGeneratedBatch } from "./generated-schema";

function question(overrides: Record<string, unknown> = {}) {
  return {
    statement: "Segundo o conteúdo estudado, qual alternativa apresenta a definição correta?",
    options: {
      A: "A primeira alternativa plausível.",
      B: "A segunda alternativa plausível.",
      C: "A terceira alternativa plausível.",
      D: "A quarta alternativa plausível.",
      E: "A quinta alternativa plausível.",
    },
    answer: "C",
    explanation: "A resposta correta decorre do conceito central do conteúdo. As demais alternativas confundem definições e aplicações diferentes.",
    ...overrides,
  };
}

describe("generated question validation", () => {
  it("normalizes accents, case and punctuation for duplicate checks", () => {
    expect(normalizeQuestionText("AÇÃO,   Penal!")).toBe("acao penal");
  });

  it("accepts a valid multiple-choice batch", () => {
    expect(validateGeneratedBatch({ questions: [question()] }, 1, "multiple_choice")).toHaveLength(1);
  });

  it("rejects an answer key that does not exist", () => {
    expect(() => validateGeneratedBatch({ questions: [question({ answer: "F" })] }, 1, "multiple_choice")).toThrow();
  });

  it("rejects missing or unexpected alternatives", () => {
    const invalid = question({ options: { A: "Um", B: "Dois", C: "Três", D: "Quatro" } });
    expect(() => validateGeneratedBatch({ questions: [invalid] }, 1, "multiple_choice")).toThrow(/alternativas/i);
  });

  it("rejects repeated alternatives after normalization", () => {
    const invalid = question({ options: { A: "Ação penal.", B: "acao penal", C: "Terceira", D: "Quarta", E: "Quinta" } });
    expect(() => validateGeneratedBatch({ questions: [invalid] }, 1, "multiple_choice")).toThrow(/repetidas/i);
  });

  it("rejects duplicate statements even when punctuation and accents differ", () => {
    const first = question();
    const second = question({ statement: "SEGUNDO o conteúdo estudado qual alternativa apresenta a definição correta!" });
    expect(() => validateGeneratedBatch({ questions: [first, second] }, 2, "multiple_choice")).toThrow(/repetido/i);
  });

  it("rejects an incorrect batch size and unsupported kind", () => {
    expect(() => validateGeneratedBatch({ questions: [question()] }, 2, "multiple_choice")).toThrow();
    expect(() => validateGeneratedBatch({ questions: [question()] }, 1, "essay")).toThrow(/tipo/i);
  });

  it("accepts true/false questions only with A and B", () => {
    const item = question({ options: { A: "Verdadeiro", B: "Falso" }, answer: "A" });
    expect(validateGeneratedBatch({ questions: [item] }, 1, "true_false")).toHaveLength(1);
  });
});

describe("textual similarity safeguards", () => {
  it("scores highly overlapping question wording", () => {
    expect(textualSimilarity("Qual é a definição correta do poder de polícia administrativa?", "Qual a definição correta do poder de polícia administrativa?")).toBeGreaterThan(0.75);
  });
  it("flags near-identical statements but not unrelated topics", () => {
    expect(isNearDuplicate("Qual é a definição correta do poder de polícia administrativa?", ["Qual a definição correta do poder de polícia administrativa?"])).toBe(true);
    expect(isNearDuplicate("Resolva a equação do segundo grau apresentada abaixo.", ["Qual a definição correta do poder de polícia administrativa?"])).toBe(false);
  });
  it("detects simple paraphrases after removing generic question wording", () => {
    expect(isNearDuplicate(
      "Assinale a alternativa correta sobre os princípios da administração pública.",
      ["Marque a opção correta referente aos princípios da administração pública."],
      0.65,
    )).toBe(true);
  });
  it("does not treat a shared generic stem as a duplicate", () => {
    expect(isNearDuplicate(
      "Segundo o conteúdo estudado, qual alternativa apresenta a definição correta de juros compostos?",
      ["Segundo o conteúdo estudado, qual alternativa apresenta a definição correta de oração subordinada?"],
      0.65,
    )).toBe(false);
  });
});
