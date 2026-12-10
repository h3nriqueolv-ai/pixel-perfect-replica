import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { contentFor, type ExamScope } from "./exams";
import { generatedPayloadSchema } from "./generated-schema";
import type { Question } from "./content";

export async function studyApiUser(request: Request) {
  const header = request.headers.get("authorization");
  const token = header?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return null;
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Serviço indisponível");
  const sb = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: { headers: { Authorization: `Bearer ${token}` }, fetch: (input, init) => {
      const h = new Headers(init?.headers);
      h.set("apikey", key);
      if (h.get("Authorization") === `Bearer ${key}`) h.set("Authorization", `Bearer ${token}`);
      return fetch(input, { ...init, headers: h });
    } },
  });
  const { data, error } = await sb.auth.getUser(token);
  return error || !data.user ? null : { sb, userId: data.user.id };
}
export async function apiQuestion(auth: NonNullable<Awaited<ReturnType<typeof studyApiUser>>>, exam: ExamScope, id: string): Promise<{ q: Question; generated: boolean; explanation?: string } | null> {
  const official = contentFor(exam).questions.find((q) => q.id === id);
  if (official) return { q: official, generated: false };
  const { data, error } = await auth.sb.from("generated_questions").select("id,payload,explanation,subject,topic_id").eq("id", id).eq("exam", exam).eq("user_id", auth.userId).maybeSingle();
  if (error || !data) return null;
  const payload = generatedPayloadSchema.safeParse({ ...(typeof data.payload === "object" && data.payload !== null ? data.payload : {}), explanation: data.explanation });
  if (!payload.success) return null;
  return { q: { id, number: 1, subject: data.subject, bankDiscipline: data.subject, topic: data.topic_id, statement: payload.data.statement, options: payload.data.options, answer: payload.data.answer, annulled: false }, generated: true, explanation: data.explanation };
}