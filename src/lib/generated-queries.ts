import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { generatedPayloadSchema, type GeneratedQuestion } from "./generated-schema";
import type { ExamScope } from "./exams";
import { useExam } from "./exam-context";
import { getRouteApi } from "@tanstack/react-router";
export const generatedOptions = (id: string, exam: ExamScope) => queryOptions({
  queryKey: ["generated", id, exam],
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("generated_questions").select("id,subject,topic_id,kind,difficulty,payload,explanation").eq("user_id", id).eq("exam", exam).order("created_at", { ascending: false }).limit(500).abortSignal(signal);
    if (error) throw error;
    return data.map((r, i): GeneratedQuestion => {
      const q = generatedPayloadSchema.parse({ ...(typeof r.payload === "object" && r.payload !== null ? r.payload : {}), explanation: r.explanation });
      return { ...q, id: r.id, number: i + 1, subject: r.subject, topic: r.topic_id, topicId: r.topic_id, bankDiscipline: r.subject, annulled: false, generated: true, difficulty: r.difficulty, kind: r.kind };
    });
  },
  staleTime: 60_000,
});
export function useGeneratedBank() {
  const user = getRouteApi("/_authenticated").useRouteContext().user;
  return useSuspenseQuery(generatedOptions(user.id, useExam().scope)).data;
}
export const generatedAttemptsOptions = (id: string, exam: ExamScope) => queryOptions({
  queryKey: ["generated-attempts", id, exam],
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("generated_attempts").select("question_id,subject,correct,time_ms,created_at").eq("user_id", id).eq("exam", exam).order("created_at", { ascending: false }).limit(1000).abortSignal(signal);
    if (error) throw error;
    return data;
  },
  staleTime: 30_000,
});
export function useGeneratedAttempts() {
  const user = getRouteApi("/_authenticated").useRouteContext().user;
  return useSuspenseQuery(generatedAttemptsOptions(user.id, useExam().scope)).data;
}
export function useQuestionLookup() {
  const exam = useExam();
  const generated = useGeneratedBank();
  return useMemo(() => {
    const index = new Map(exam.questions.map((question) => [question.id, question]));
    for (const question of generated) index.set(question.id, question);
    return (id: string) => index.get(id);
  }, [exam.scope, generated]);
}