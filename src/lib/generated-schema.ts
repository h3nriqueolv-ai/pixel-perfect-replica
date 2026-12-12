import { z } from "zod";
import type { Question } from "./content";

export const scopeSchema = z.enum(["pmerj", "esa-geral", "esa-musica", "esa-saude"]);

export const generatedPayloadSchema = z.object({
  statement: z.string().trim().min(10).max(4_000),
  options: z.record(z.string(), z.string().trim().min(1).max(1_000)),
  answer: z.string().regex(/^[A-E]$/),
  explanation: z.string().trim().min(50).max(12_000),
}).strict().superRefine((question, ctx) => {
  if (!Object.hasOwn(question.options, question.answer)) {
    ctx.addIssue({ code: "custom", path: ["answer"], message: "Gabarito não corresponde a uma alternativa." });
  }
});

export type GeneratedQuestion = Question & { generated: true; explanation: string; kind: string; difficulty: string; topicId: string; qualityStatus: "pending" | "reviewed" | "approved" | "flagged" };

/** Normalização conservadora para detectar duplicatas textuais sem depender de pontuação ou acentuação. */
export function normalizeQuestionText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** Similaridade lexical ponderada por termos de conteúdo e pares de palavras.
 * Ajuda a capturar paráfrases simples, mas não equivale a análise semântica.
 */
const QUESTION_STOP_WORDS = new Set([
  "a", "as", "o", "os", "um", "uma", "uns", "umas", "de", "da", "das", "do", "dos",
  "em", "no", "na", "nos", "nas", "por", "para", "com", "sem", "que", "qual", "quais",
  "e", "ou", "se", "ao", "aos", "à", "às", "é", "ser", "são", "foi", "seria", "correta",
  "correto", "incorreta", "incorreto", "assinale", "alternativa", "apresenta", "apresentar",
  "acordo", "segundo", "conteúdo", "estudado", "abaixo", "respectivamente", "marque", "marcar", "opcao", "referente", "sobre",
]);

function questionFeatures(value: string) {
  const words = normalizeQuestionText(value).split(" ").filter((word) => word.length > 2 && !QUESTION_STOP_WORDS.has(word));
  const tokens = new Set(words);
  const bigrams = new Set(words.slice(1).map((word, index) => `${words[index]} ${word}`));
  return { tokens, bigrams };
}

function dice(left: Set<string>, right: Set<string>) {
  if (!left.size || !right.size) return 0;
  let common = 0;
  for (const token of left) if (right.has(token)) common++;
  return (2 * common) / (left.size + right.size);
}

export function textualSimilarity(left: string, right: string) {
  const a = questionFeatures(left);
  const b = questionFeatures(right);
  if (!a.tokens.size || !b.tokens.size) return 0;
  return dice(a.tokens, b.tokens) * 0.7 + dice(a.bigrams, b.bigrams) * 0.3;
}

export function isNearDuplicate(statement: string, previous: string[], threshold = 0.78) {
  const normalized = normalizeQuestionText(statement);
  return previous.some((candidate) => normalizeQuestionText(candidate) === normalized || textualSimilarity(statement, candidate) >= threshold);
}

export function validateGeneratedBatch(value: unknown, count: number, kind: string) {
  if (!Number.isInteger(count) || count < 1 || count > 30) {
    throw new Error("Quantidade de questões inválida");
  }
  if (kind !== "multiple_choice" && kind !== "true_false") {
    throw new Error("Tipo de questão inválido");
  }

  const data = z.object({ questions: z.array(generatedPayloadSchema).length(count) }).strict().parse(value);
  const expected = kind === "true_false" ? ["A", "B"] : ["A", "B", "C", "D", "E"];
  const seenStatements = new Set<string>();

  for (const [index, question] of data.questions.entries()) {
    const keys = Object.keys(question.options).sort();
    if (keys.join(",") !== expected.join(",")) {
      throw new Error(`Questão ${index + 1}: conjunto de alternativas inválido.`);
    }

    const normalizedOptions = Object.values(question.options).map(normalizeQuestionText);
    if (normalizedOptions.some((option) => !option) || new Set(normalizedOptions).size !== expected.length) {
      throw new Error(`Questão ${index + 1}: alternativas vazias ou repetidas.`);
    }

    const statement = normalizeQuestionText(question.statement);
    if (!statement || seenStatements.has(statement)) {
      throw new Error(`Questão ${index + 1}: enunciado vazio ou repetido no lote.`);
    }
    seenStatements.add(statement);
  }

  return data.questions;
}
