import type { ExamScope } from "./exams";
import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type TopicStatus = "pendente" | "concluido" | "revisao";
export type ChatMessage = { role: "user" | "assistant"; content: string };
export const DEFAULT_GOAL = { daily_minutes: 120, study_days: [1, 2, 3, 4, 5, 6] };
export const studyKey = (resource: string, userId: string, exam: ExamScope = "pmerj") => [resource, userId, exam] as const;

export const progressOptions = (id: string, exam: ExamScope = "pmerj") => queryOptions({
  queryKey: studyKey("progress", id, exam),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("topic_progress").select("topic_id,status").eq("user_id", id).eq("exam", exam).abortSignal(signal);
    if (error) throw error;
    return Object.fromEntries(data.map((r) => [r.topic_id, r.status as TopicStatus])) as Record<string, TopicStatus>;
  },
});
export const attemptsOptions = (id: string, exam: ExamScope = "pmerj") => queryOptions({
  queryKey: studyKey("attempts", id, exam),
  queryFn: async ({ signal }) => {
    const rows: { question_id: string; subject: string; correct: boolean; time_ms: number; created_at: string }[] = [];
    for (let from = 0; ; from += 500) {
      const { data, error } = await supabase.from("question_attempts").select("question_id,subject,correct,time_ms,created_at").eq("user_id", id).eq("exam", exam).order("created_at", { ascending: false }).range(from, from + 499).abortSignal(signal);
      if (error) throw error;
      rows.push(...data);
      if (data.length < 500) break;
    }
    return rows;
  },
});
export const favoritesOptions = (id: string, exam: ExamScope = "pmerj") => queryOptions({
  queryKey: studyKey("favorites", id, exam),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("favorites").select("question_id").eq("user_id", id).eq("exam", exam).abortSignal(signal);
    if (error) throw error;
    return data.map((r) => r.question_id);
  },
});
export const reviewsOptions = (id: string, exam: ExamScope = "pmerj") => queryOptions({
  queryKey: studyKey("reviews", id, exam),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("review_items").select("question_id,stage,due_at").eq("user_id", id).eq("exam", exam).order("due_at").abortSignal(signal);
    if (error) throw error;
    return data;
  },
});
export const goalOptions = (id: string, exam: ExamScope = "pmerj") => queryOptions({
  queryKey: studyKey("goal", id, exam),
  queryFn: async ({ signal }) => {
    const query = exam === "pmerj"
      ? supabase.from("study_goals").select("daily_minutes,study_days").eq("user_id", id)
      : supabase.from("exam_study_goals").select("daily_minutes,study_days").eq("user_id", id).eq("exam", exam);
    const { data, error } = await query.abortSignal(signal).maybeSingle();
    if (error) throw error;
    return data ?? DEFAULT_GOAL;
  },
});
export const sessionsOptions = (id: string, exam: ExamScope = "pmerj") => queryOptions({
  queryKey: studyKey("sessions", id, exam),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("study_sessions").select("id,subject,minutes,studied_on,created_at").eq("user_id", id).eq("exam", exam).order("created_at", { ascending: false }).limit(500).abortSignal(signal);
    if (error) throw error;
    return data;
  },
});
export const historyOptions = (id: string, exam: ExamScope = "pmerj") => queryOptions({
  queryKey: studyKey("simulados", id, exam),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("simulados").select("created_at,score,total,used_s,source").eq("user_id", id).eq("exam", exam).order("created_at", { ascending: false }).limit(10).abortSignal(signal);
    if (error) throw error;
    return data;
  },
});
export const chatOptions = (id: string, exam: ExamScope = "pmerj") => queryOptions({
  queryKey: studyKey("chat", id, exam),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("chat_messages").select("role,content").eq("user_id", id).eq("exam", exam).order("created_at").limit(200).abortSignal(signal);
    if (error) throw error;
    return data as ChatMessage[];
  },
});
export const lessonStateOptions = (id: string, exam: ExamScope) => queryOptions({
  queryKey: studyKey("lesson-state", id, exam),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("lesson_study_state").select("state,updated_at").eq("user_id", id).eq("exam", exam).maybeSingle().abortSignal(signal);
    const storageKey = `prontidao:lesson-state:${id}:${exam}`;
    if (error?.code === "42P01") {
      try { return JSON.parse(window.localStorage.getItem(storageKey) ?? "{}") as Record<string, unknown>; } catch { return {}; }
    }
    if (error) throw error;
    if (data?.state) return data.state;
    try { return JSON.parse(window.localStorage.getItem(storageKey) ?? "{}") as Record<string, unknown>; } catch { return {}; }
  },
  staleTime: 15_000,
});
