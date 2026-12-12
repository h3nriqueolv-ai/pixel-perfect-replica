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

/** Detecta paráfrases muito próximas por sobreposição de termos. Não substitui revisão semântica humana. */
export function textualSimilarity(left: string, right: string) {
  const tokens = (value: string) => new Set(normalizeQuestionText(value).split(" ").filter((word) => word.length > 2));
  const a = tokens(left);
  const b = tokens(right);
  if (!a.size || !b.size) return 0;
  let intersection = 0;
  for (const token of a) if (b.has(token)) intersection++;
  return intersection / (a.size + b.size - intersection);
}

export function isNearDuplicate(statement: string, previous: string[], threshold = 0.88) {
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
