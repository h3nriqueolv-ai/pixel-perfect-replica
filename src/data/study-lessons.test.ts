import { describe, expect, it } from "vitest";
import { buildStudyLesson } from "./study-lessons";
import { contentFor } from "@/lib/exams";

describe("study lesson coverage", () => {
  it.each(["pmerj", "esa-geral", "esa-musica", "esa-saude"] as const)("builds usable practice for every %s syllabus topic", (scope) => {
    const exam = contentFor(scope);
    for (const subject of exam.subjects) {
      for (const topic of subject.topics) {
        const lesson = buildStudyLesson(subject, topic);
        const unitCount = topic.subtopics.length || Math.max(1, topic.title.split(/;\\s*/).filter((part) => part.trim()).length);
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
