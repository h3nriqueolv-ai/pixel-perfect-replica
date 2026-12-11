import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { contentFor, examScope, parseExamSearch } from "@/lib/exams";
import { studyKey } from "@/lib/study-queries";
import { validateGeneratedBatch } from "@/lib/generated-schema";

describe("Independent study environments", () => {
  it("does not reuse PMERJ progress in ESA", () => {
    const qc = new QueryClient();
    qc.setQueryData(studyKey("progress", "student", "pmerj"), { "pt-1": "concluido" });
    expect(qc.getQueryData(studyKey("progress", "student", "esa-geral"))).toBeUndefined();
    expect(qc.getQueryData(studyKey("progress", "student", "pmerj"))).toEqual({ "pt-1": "concluido" });
    qc.clear();
  });
  it("keeps ESA formation areas independent", () => {
    const general = contentFor("esa-geral");
    const music = contentFor("esa-musica");
    const health = contentFor("esa-saude");
    expect(general.subjects.map((s) => s.id)).not.toContain("tmu");
    expect(general.subjects.map((s) => s.id)).not.toContain("enf");
    expect(music.subjects.map((s) => s.id)).toContain("tmu");
    expect(music.subjects.map((s) => s.id)).not.toContain("enf");
    expect(health.subjects.map((s) => s.id)).toContain("enf");
    expect(health.subjects.map((s) => s.id)).not.toContain("tmu");
    expect(general.subjects[0]?.topics[0]?.id).not.toEqual(music.subjects[0]?.topics[0]?.id);
  });
  it("defaults the ESA choice to the requested general area", () => {
    expect(examScope(parseExamSearch({ concurso: "esa" }))).toBe("esa-geral");
  });
  it("never substitutes generated questions for official ESA questions", () => {
    expect(contentFor("esa-geral").questions).toEqual([]);
    expect(contentFor("pmerj").questions.length).toBeGreaterThan(0);
  });
});

const exercise = { statement: "Qual é o resultado de 2 + 2?", options: { A: "1", B: "2", C: "3", D: "4", E: "5" }, answer: "D", explanation: "Somando dois elementos a outros dois elementos, temos quatro. As demais alternativas não correspondem à soma." };
describe("Generated exercise validation", () => {
  it("rejects a key that is not one of the alternatives", () => {
    expect(() => validateGeneratedBatch({ questions: [{ ...exercise, answer: "F" }] }, 1, "multiple_choice")).toThrow();
  });
  it("rejects repeated exercises within a session", () => {
    expect(() => validateGeneratedBatch({ questions: [exercise, exercise] }, 2, "multiple_choice")).toThrow("Questão repetida");
  });
  it("requires the requested quantity", () => {
    expect(() => validateGeneratedBatch({ questions: [exercise] }, 15, "multiple_choice")).toThrow("Quantidade");
  });
  it("requires exactly five distinct alternatives in multiple choice", () => {
    expect(() => validateGeneratedBatch({ questions: [{ ...exercise, options: { ...exercise.options, E: "4" } }] }, 1, "multiple_choice")).toThrow("Alternativas repetidas");
    expect(validateGeneratedBatch({ questions: [exercise] }, 1, "multiple_choice")).toHaveLength(1);
  });
});