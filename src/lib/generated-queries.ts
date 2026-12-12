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
    const rows: { id: string; subject: string; topic_id: string; kind: string; difficulty: string; payload: unknown; explanation: string; quality_status: string }[] = [];
    for (let from = 0; ; from += 500) {
      let { data, error } = await supabase.from("generated_questions").select("id,subject,topic_id,kind,difficulty,payload,explanation,quality_status").eq("user_id", id).eq("exam", exam).order("created_at", { ascending: false }).range(from, from + 499).abortSignal(signal);
      if (error?.code === "42703") {
        const fallback = await supabase.from("generated_questions").select("id,subject,topic_id,kind,difficulty,payload,explanation").eq("user_id", id).eq("exam", exam).order("created_at", { ascending: false }).range(from, from + 499).abortSignal(signal);
        if (fallback.error) throw fallback.error;
        data = fallback.data.map((row) => ({ ...row, quality_status: "pending" }));
        error = null;
      }
      if (error) throw error;
      rows.push(...data);
      if (data.length < 500) break;
    }
    return rows.map((r, i): GeneratedQuestion => {
      const q = generatedPayloadSchema.parse({ ...(typeof r.payload === "object" && r.payload !== null ? r.payload : {}), explanation: r.explanation });
      return { ...q, id: r.id, number: i + 1, subject: r.subject, topic: r.topic_id, topicId: r.topic_id, bankDiscipline: r.subject, annulled: false, generated: true, difficulty: r.difficulty, kind: r.kind, qualityStatus: r.quality_status };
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
    const rows: { question_id: string; subject: string; correct: boolean; time_ms: number; created_at: string }[] = [];
    for (let from = 0; ; from += 500) {
      const { data, error } = await supabase.from("generated_attempts").select("question_id,subject,correct,time_ms,created_at").eq("user_id", id).eq("exam", exam).order("created_at", { ascending: false }).range(from, from + 499).abortSignal(signal);
      if (error) throw error;
      rows.push(...data);
      if (data.length < 500) break;
    }
    return rows;
  },
  staleTime: 30_000,
});
export function useGeneratedAttempts() {
  const user = getRouteApi("/_authenticated").useRouteContext().user;
  return useSuspenseQuery(generatedAttemptsOptions(user.id, useExam().scope)).data;
}
export const generatedTopicIndexOptions = (id: string, exam: ExamScope) => queryOptions({
  queryKey: ["generated-topic-index", id, exam],
  queryFn: async ({ signal }) => {
    const rows: { id: string; topic_id: string }[] = [];
    for (let from = 0; ; from += 500) {
      const { data, error } = await supabase.from("generated_questions").select("id,topic_id").eq("user_id", id).eq("exam", exam).order("created_at", { ascending: false }).range(from, from + 499).abortSignal(signal);
      if (error) throw error;
      rows.push(...data);
      if (data.length < 500) break;
    }
    return rows;
  },
  staleTime: 60_000,
});

export function useQuestionLookup() {
  const exam = useExam();
  const user = getRouteApi("/_authenticated").useRouteContext().user;
  const generatedTopics = useSuspenseQuery(generatedTopicIndexOptions(user.id, exam.scope)).data;
  return useMemo(() => {
    const index = new Map<string, { topic: string }>();
    for (const question of exam.questions) index.set(question.id, { topic: question.topic });
    for (const question of generatedTopics) index.set(question.id, { topic: question.topic_id });
    return (id: string) => index.get(id);
  }, [exam.scope, exam.questions, generatedTopics]);
}
