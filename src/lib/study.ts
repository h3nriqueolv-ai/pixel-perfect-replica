import { generatedAttemptsOptions } from "./generated-queries";
import type { ExamScope } from "./exams";
import { useExam } from "./exam-context";
import { answerGenerated } from "./generated.functions";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { nextReview, questionById } from "@/lib/content";
import { getRouteApi } from "@tanstack/react-router";
import { useMemo } from "react";
import { progressOptions, attemptsOptions, favoritesOptions, reviewsOptions, studyKey, type TopicStatus } from "./study-queries";
export type { TopicStatus } from "./study-queries";
const authRoute = getRouteApi("/_authenticated");
export function useStudyUserId() { return authRoute.useRouteContext().user.id; }

async function uid() {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error("Não autenticado");
  return id;
}

export function useProgress() {
  return useSuspenseQuery(progressOptions(useStudyUserId(), useExam().scope));
}

export async function setTopicStatus(topicId: string, status: TopicStatus, exam: ExamScope = "pmerj") {
  const user_id = await uid();
  const { error } = await supabase.from("topic_progress").upsert({ user_id, exam, topic_id: topicId, status, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export function useAttempts() {
  return useSuspenseQuery(attemptsOptions(useStudyUserId(), useExam().scope));
}

export function useFavorites() {
  const result = useSuspenseQuery(favoritesOptions(useStudyUserId(), useExam().scope));
  const data = useMemo(() => new Set(result.data), [result.data]);
  return { ...result, data };
}

export function useReviews() {
  return useSuspenseQuery(reviewsOptions(useStudyUserId(), useExam().scope));
}

export async function toggleFavorite(questionId: string, on: boolean, exam: ExamScope = "pmerj") {
  const user_id = await uid();
  const r = on
    ? await supabase.from("favorites").upsert({ user_id, exam, question_id: questionId })
    : await supabase.from("favorites").delete().eq("user_id", user_id).eq("exam", exam).eq("question_id", questionId);
  if (r.error) throw r.error;
}

/** Records the attempt and updates the spaced-review schedule. */
export async function recordAttempt(questionId: string, chosen: string, timeMs: number, exam: ExamScope = "pmerj") {
  if (questionId.startsWith("gen-")) return answerGenerated({ data: { questionId, chosen, timeMs, exam } });
  const q = exam === "pmerj" ? questionById(questionId) : undefined;
  if (!q) throw new Error("Questão inválida");
  const correct = chosen === q.answer;
  const user_id = await uid();
  const { error } = await supabase.from("question_attempts").insert({ user_id, exam, question_id: q.id, subject: q.subject, chosen, correct, time_ms: timeMs });
  if (error) throw error;

  const { data: existing, error: reviewError } = await supabase.from("review_items").select("stage").eq("user_id", user_id).eq("exam", exam).eq("question_id", q.id).maybeSingle();
  if (reviewError) throw reviewError;
  if (!existing && correct) return correct;
  const next = nextReview(existing?.stage ?? 0, correct);
  if (next) {
    const { error } = await supabase.from("review_items").upsert({ user_id, exam, question_id: q.id, stage: next.stage, due_at: next.dueAt.toISOString(), updated_at: new Date().toISOString() });
    if (error) throw error;
  } else {
    const { error } = await supabase.from("review_items").delete().eq("user_id", user_id).eq("exam", exam).eq("question_id", q.id);
    if (error) throw error;
  }
  return correct;
}

export function useInvalidateStudy() {
  const qc = useQueryClient();
  const id = useStudyUserId();
  const exam = useExam().scope;
  return (resources: string[] = ["attempts", "reviews"]) => {
    if (resources.includes("attempts")) void qc.invalidateQueries({ queryKey: generatedAttemptsOptions(id, exam).queryKey });
    for (const resource of resources) void qc.invalidateQueries({ queryKey: studyKey(resource, id, exam) });
  };
}
