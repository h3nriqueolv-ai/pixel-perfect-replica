import { describe, expect, it } from "vitest";
import { buildStudyLesson } from "./study-lessons";
import { contentFor } from "@/lib/exams";
import { QUESTIONS } from "@/lib/content";

describe("study lesson coverage", () => {
  it.each(["pmerj", "esa-geral", "esa-musica", "esa-saude"] as const)("builds usable practice for every %s syllabus topic", (scope) => {
    const exam = contentFor(scope);
    for (const subject of exam.subjects) {
      for (const topic of subject.topics) {
        const lesson = buildStudyLesson(subject, topic);
        const unitCount = topic.subtopics.length || Math.max(1, topic.title.split(/;\s*/).filter((part) => part.trim()).length);
        expect(lesson.sections).toHaveLength(7);
        expect(lesson.quizQuestions).toHaveLength(unitCount * 3);
        for (const question of lesson.quizQuestions) {
          expect(question.prompt.trim().length).toBeGreaterThan(20);
          expect(question.options).toHaveLength(4);
          expect(new Set(question.options).size).toBe(4);
          expect(question.answer).toBeGreaterThanOrEqual(0);
          expect(question.answer).toBeLessThan(question.options.length);
          expect(question.explanation.trim().length).toBeGreaterThan(40);
        }
      }
    }
  });
});


describe("PMERJ Portuguese lesson routing", () => {
  it("uses Portuguese grammar content for the subject named Língua Portuguesa", () => {
    const exam = contentFor("pmerj");
    const subject = exam.subjects.find((item) => /língua portuguesa/i.test(item.name));
    expect(subject).toBeDefined();
    const topic = subject!.topics.find((item) => /ortografia/i.test(item.title));
    expect(topic).toBeDefined();
    const lesson = buildStudyLesson(subject!, topic!);
    expect(lesson.sections[0]!.content).toContain("Ortografia é a convenção oficial de escrita");
    expect(lesson.sections[0]!.content).not.toContain("O estudo de legislação deve partir");
  });
});

describe("PMERJ legislative study warnings", () => {
  it("shows the current-law warning inside the Decreto-Lei 667 lesson", () => {
    const exam = contentFor("pmerj");
    const subject = exam.subjects.find((item) => /legislação aplicada à pmerj/i.test(item.name));
    expect(subject).toBeDefined();
    const topic = subject!.topics.find((item) => /decreto-lei.*667/i.test(item.title));
    expect(topic).toBeDefined();
    const lesson = buildStudyLesson(subject!, topic!);
    expect(lesson.sections[0]!.content).toContain("ALERTA DE ATUALIZAÇÃO LEGISLATIVA");
    expect(lesson.sections[0]!.content).toContain("Lei nº 14.751/2023");
  });
});

describe("discipline-aware lesson fallbacks", () => {
  it.each(["pmerj", "esa-geral", "esa-musica", "esa-saude"] as const)("never routes non-law subjects into legal explanations for %s", (scope) => {
    const exam = contentFor(scope);
    for (const subject of exam.subjects) {
      if (/direito|legislação|humanos|penal|processo/i.test(subject.name)) continue;
      for (const topic of subject.topics) {
        const lesson = buildStudyLesson(subject, topic);
        expect(lesson.sections[0]!.content).not.toContain("O estudo de legislação deve partir");
      }
    }
  });
});

describe("Portuguese reading instruction", () => {
  it("teaches text-based inference instead of generic legal concepts", () => {
    const exam = contentFor("pmerj");
    const subject = exam.subjects.find((item) => /língua portuguesa/i.test(item.name))!;
    const topic = subject.topics.find((item) => /leitura e interpretação/i.test(item.title))!;
    const lesson = buildStudyLesson(subject, topic);
    expect(lesson.sections[0]!.content).toContain("inferência autorizada");
    expect(lesson.sections[0]!.content).toContain("pistas textuais");
  });
});


describe("official question bank integrity", () => {
  it("keeps official questions identifiable, answerable and free of duplicate IDs", () => {
    expect(QUESTIONS.length).toBeGreaterThan(0);
    expect(new Set(QUESTIONS.map((question) => question.id)).size).toBe(QUESTIONS.length);
    for (const question of QUESTIONS) {
      expect(question.id.trim().length).toBeGreaterThan(5);
      expect(question.statement.trim().length).toBeGreaterThan(20);
      expect(question.answer).toBeTruthy();
      expect(question.options[question.answer!]).toBeTruthy();
      expect(Object.keys(question.options).length).toBeGreaterThanOrEqual(4);
    }
  });

  it("does not label the PMERJ source bank as ESA questions", () => {
    for (const question of QUESTIONS) {
      expect(question.id).toContain("pmerj-2024");
    }
  });
});
