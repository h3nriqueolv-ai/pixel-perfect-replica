import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type TopicStatus = "pendente" | "concluido" | "revisao";
export type ChatMessage = { role: "user" | "assistant"; content: string };
export const DEFAULT_GOAL = { daily_minutes: 120, study_days: [1, 2, 3, 4, 5, 6] };
export const studyKey = (resource: string, userId: string) => [resource, userId] as const;

export const progressOptions = (id: string) => queryOptions({
  queryKey: studyKey("progress", id),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("topic_progress").select("topic_id,status").eq("user_id", id).abortSignal(signal);
    if (error) throw error;
    return Object.fromEntries(data.map((r) => [r.topic_id, r.status as TopicStatus])) as Record<string, TopicStatus>;
  },
});
export const attemptsOptions = (id: string) => queryOptions({
  queryKey: studyKey("attempts", id),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("question_attempts").select("question_id,subject,correct,time_ms,created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(1000).abortSignal(signal);
    if (error) throw error;
    return data;
  },
});
export const favoritesOptions = (id: string) => queryOptions({
  queryKey: studyKey("favorites", id),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("favorites").select("question_id").eq("user_id", id).abortSignal(signal);
    if (error) throw error;
    return data.map((r) => r.question_id);
  },
});
export const reviewsOptions = (id: string) => queryOptions({
  queryKey: studyKey("reviews", id),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("review_items").select("question_id,stage,due_at").eq("user_id", id).order("due_at").abortSignal(signal);
    if (error) throw error;
    return data;
  },
});
export const goalOptions = (id: string) => queryOptions({
  queryKey: studyKey("goal", id),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("study_goals").select("daily_minutes,study_days").eq("user_id", id).abortSignal(signal).maybeSingle();
    if (error) throw error;
    return data ?? DEFAULT_GOAL;
  },
});
export const sessionsOptions = (id: string) => queryOptions({
  queryKey: studyKey("sessions", id),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("study_sessions").select("id,subject,minutes,studied_on,created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(500).abortSignal(signal);
    if (error) throw error;
    return data;
  },
});
export const historyOptions = (id: string) => queryOptions({
  queryKey: studyKey("simulados", id),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("simulados").select("created_at,score,total,used_s").eq("user_id", id).order("created_at", { ascending: false }).limit(10).abortSignal(signal);
    if (error) throw error;
    return data;
  },
});
export const chatOptions = (id: string) => queryOptions({
  queryKey: studyKey("chat", id),
  queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from("chat_messages").select("role,content").eq("user_id", id).order("created_at").limit(200).abortSignal(signal);
    if (error) throw error;
    return data as ChatMessage[];
  },
});