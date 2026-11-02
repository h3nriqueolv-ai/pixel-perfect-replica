import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { questionById } from "@/lib/content";

async function uid() {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Não autenticado");
  return data.user.id;
}

export type TopicStatus = "pendente" | "concluido" | "revisao";

export function useProgress() {
  return useQuery({
    queryKey: ["progress"],
    queryFn: async () => {
      const { data, error } = await supabase.from("topic_progress").select("topic_id,status");
      if (error) throw error;
      return Object.fromEntries(data.map((r) => [r.topic_id, r.status as TopicStatus])) as Record<string, TopicStatus>;
    },
  });
}

export async function setTopicStatus(topicId: string, status: TopicStatus) {
  const user_id = await uid();
  const { error } = await supabase.from("topic_progress").upsert({ user_id, topic_id: topicId, status, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export function useAttempts() {
  return useQuery({
    queryKey: ["attempts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("question_attempts").select("question_id,subject,correct,time_ms,created_at").order("created_at", { ascending: false }).limit(1000);
      if (error) throw error;
      return data;
    },
  });
}

export function useFavorites() {
  return useQuery({
    queryKey: ["favorites"],
    queryFn: async () => {
      const { data, error } = await supabase.from("favorites").select("question_id");
      if (error) throw error;
      return new Set(data.map((r) => r.question_id));
    },
  });
}

export function useReviews() {
  return useQuery({
    queryKey: ["reviews"],
    queryFn: async () => {
      const { data, error } = await supabase.from("review_items").select("question_id,stage,due_at").order("due_at");
      if (error) throw error;
      return data;
    },
  });
}

export async function toggleFavorite(questionId: string, on: boolean) {
  const user_id = await uid();
  const r = on
    ? await supabase.from("favorites").upsert({ user_id, question_id: questionId })
    : await supabase.from("favorites").delete().eq("user_id", user_id).eq("question_id", questionId);
  if (r.error) throw r.error;
}

/** Records an attempt and its spaced-review update in one database transaction. */
export async function recordAttempt(questionId: string, chosen: string, timeMs: number) {
  const q = questionById(questionId);
  if (!q) throw new Error("Questão inválida");

  const { data: correct, error } = await supabase.rpc("record_question_attempt", {
    p_question_id: q.id,
    p_subject: q.subject,
    p_chosen: chosen,
    p_correct: chosen === q.answer,
    p_time_ms: timeMs,
  });

  if (error) throw error;
  if (typeof correct !== "boolean") throw new Error("O banco não confirmou o registro da resposta");
  return correct;
}

export function useInvalidateStudy() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ["attempts"] });
    qc.invalidateQueries({ queryKey: ["reviews"] });
    qc.invalidateQueries({ queryKey: ["favorites"] });
  };
}
