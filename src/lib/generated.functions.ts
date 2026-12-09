import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { generatedPayloadSchema, scopeSchema } from "./generated-schema";
import { nextReview } from "./content";
export const answerGenerated = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ questionId: z.string().startsWith("gen-"), exam: scopeSchema, chosen: z.string().max(1), timeMs: z.number().int().min(0).max(2147483647) }))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from("generated_questions").select("payload,explanation,subject").eq("id", data.questionId).eq("exam", data.exam).eq("user_id", context.userId).maybeSingle();
    if (error || !row) throw new Error("Exercício não encontrado");
    const q = generatedPayloadSchema.parse({ ...(typeof row.payload === "object" && row.payload !== null ? row.payload : {}), explanation: row.explanation });
    if (!Object.hasOwn(q.options, data.chosen)) throw new Error("Alternativa inválida");
    const correct = q.answer === data.chosen;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const saved = await supabaseAdmin.from("generated_attempts").insert({ user_id: context.userId, exam: data.exam, question_id: data.questionId, subject: row.subject, chosen: data.chosen, correct, time_ms: data.timeMs });
    if (saved.error) throw new Error("Não foi possível salvar a resposta");
    const reviews = context.supabase.from("review_items");
    const { data: existing, error: reviewError } = await reviews.select("stage").eq("user_id", context.userId).eq("exam", data.exam).eq("question_id", data.questionId).maybeSingle();
    if (reviewError) throw new Error("Não foi possível consultar a revisão");
    if (!existing && correct) return correct;
    const next = nextReview(existing?.stage ?? 0, correct);
    const result = next
      ? await reviews.upsert({ user_id: context.userId, exam: data.exam, question_id: data.questionId, stage: next.stage, due_at: next.dueAt.toISOString(), updated_at: new Date().toISOString() })
      : await reviews.delete().eq("user_id", context.userId).eq("exam", data.exam).eq("question_id", data.questionId);
    if (result.error) throw new Error("Não foi possível salvar a revisão");
    return correct;
  });