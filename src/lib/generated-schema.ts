import { z } from "zod";
import type { Question } from "./content";
export const scopeSchema = z.enum(["pmerj", "esa-geral", "esa-musica", "esa-saude"]);
export const generatedPayloadSchema = z.object({
  statement: z.string().min(10), options: z.record(z.string(), z.string().min(1)), answer: z.string(), explanation: z.string().min(50),
}).refine((q) => Object.hasOwn(q.options, q.answer), "Gabarito inválido");
export type GeneratedQuestion = Question & { generated: true; explanation: string; kind: string; difficulty: string; topicId: string };
export function validateGeneratedBatch(value: unknown, count: number, kind: string) {
  const data = z.object({ questions: z.array(generatedPayloadSchema) }).parse(value);
  if (data.questions.length !== count) throw new Error("Quantidade de questões inválida");
  const seen = new Set<string>();
  for (const q of data.questions) {
    const expected = kind === "true_false" ? ["A", "B"] : ["A", "B", "C", "D", "E"];
    if (Object.keys(q.options).sort().join() !== expected.join()) throw new Error("Alternativas inválidas");
    if (new Set(Object.values(q.options).map((v) => v.trim().toLowerCase())).size !== expected.length) throw new Error("Alternativas repetidas");
    const key = q.statement.trim().toLowerCase().replace(/\s+/g, " ");
    if (seen.has(key)) throw new Error("Questão repetida");
    seen.add(key);
  }
  return data.questions;
}