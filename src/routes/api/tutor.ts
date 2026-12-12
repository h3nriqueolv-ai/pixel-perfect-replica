import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { contentFor } from "@/lib/exams";
import { scopeSchema } from "@/lib/generated-schema";
import { EXAM_SOURCE } from "@/lib/content";

const querySchema = z.object({ questionId: z.string().min(1).max(160), exam: scopeSchema.default("pmerj") });
const messageSchema = z.object({ questionId: z.string().min(1).max(160), exam: scopeSchema.default("pmerj"), message: z.string().trim().min(1).max(4000) });

export const Route = createFileRoute("/api/tutor")({ server: { handlers: {
  GET: async ({ request }) => {
    const { studyApiUser, apiQuestion } = await import("@/lib/study-api.server");
    const auth = await studyApiUser(request);
    if (!auth) return new Response("Não autenticado", { status: 401 });
    const url = new URL(request.url);
    const parsed = querySchema.safeParse({ questionId: url.searchParams.get("questionId"), exam: url.searchParams.get("exam") });
    if (!parsed.success) return new Response("Conversa inválida", { status: 400 });
    const item = await apiQuestion(auth, parsed.data.exam, parsed.data.questionId);
    if (!item) return new Response("Questão inválida", { status: 404 });
    const { data, error } = await auth.sb.from("tutor_messages").select("role,content").eq("user_id", auth.userId).eq("exam", parsed.data.exam).eq("question_id", parsed.data.questionId).order("created_at", { ascending: false }).limit(100);
    if (error) return new Response("Não foi possível carregar a conversa", { status: 503 });
    return Response.json((data ?? []).reverse(), { headers: { "cache-control": "no-store" } });
  },
  DELETE: async ({ request }) => {
    const { studyApiUser, apiQuestion } = await import("@/lib/study-api.server");
    const auth = await studyApiUser(request);
    if (!auth) return new Response("Não autenticado", { status: 401 });
    const url = new URL(request.url);
    const parsed = querySchema.safeParse({ questionId: url.searchParams.get("questionId"), exam: url.searchParams.get("exam") });
    if (!parsed.success) return new Response("Conversa inválida", { status: 400 });
    const item = await apiQuestion(auth, parsed.data.exam, parsed.data.questionId);
    if (!item) return new Response("Questão inválida", { status: 404 });
    const { error } = await auth.sb.from("tutor_messages").delete().eq("user_id", auth.userId).eq("exam", parsed.data.exam).eq("question_id", parsed.data.questionId);
    if (error) return new Response("Não foi possível limpar a conversa", { status: 503 });
    return new Response(null, { status: 204 });
  },
  POST: async ({ request }) => {
    const { studyApiUser, apiQuestion } = await import("@/lib/study-api.server");
    const auth = await studyApiUser(request);
    if (!auth) return new Response("Não autenticado", { status: 401 });
    const parsed = messageSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return new Response("Mensagem inválida", { status: 400 });
    const item = await apiQuestion(auth, parsed.data.exam, parsed.data.questionId);
    if (!item) return new Response("Questão inválida", { status: 400 });
    const { questionId, exam: scope, message } = parsed.data;
    const { data: history, error: historyError } = await auth.sb.from("tutor_messages").select("role,content").eq("user_id", auth.userId).eq("exam", scope).eq("question_id", questionId).order("created_at", { ascending: false }).limit(14);
    if (historyError) return new Response("Não foi possível carregar a conversa", { status: 503 });
    const saved = await auth.sb.from("tutor_messages").insert({ user_id: auth.userId, exam: scope, question_id: questionId, role: "user", content: message });
    if (saved.error) return new Response("Não foi possível salvar sua mensagem", { status: 503 });
    const exam = contentFor(scope);
    const q = item.q;
    const system = `Você é um professor particular paciente e didático. Concurso: ${exam.name}, área ${exam.area}. Fonte: ${item.generated ? "Exercício inédito (não oficial), gerado por IA" : EXAM_SOURCE.label}. Matéria: ${exam.subjectName(q.subject)}. Tópico: ${exam.topicName(q.topic)}.
ENUNCIADO: ${q.statement}
ALTERNATIVAS: ${Object.entries(q.options).map(([k,v]) => `${k}) ${v}`).join("\n")}
GABARITO SIGILOSO: ${q.answer}. ${item.generated ? "Este gabarito é gerado por IA, não oficial. Se identificar inconsistência, explique sem inventar uma fonte." : "Gabarito oficial FGV; nunca contradiga."}
COMO ENSINAR:
- Parta do zero, use linguagem simples e exemplos.
- Ensine o raciocínio passo a passo e relacione-o ao conteúdo do edital.
- Mostre como identificar o caminho de resolução e as pegadinhas sem revelar a resposta.
- Não repita o que já explicou; avance a partir das dúvidas anteriores.
- Se o aluno estiver confuso, tente outra explicação e verifique a compreensão.
SIGILO:
- Nunca revele ou insinue o gabarito, a menos que o aluno peça explicitamente.
- Se pedir a resposta, revele e justifique cada alternativa; nunca contradiga o gabarito oficial.
FIXAÇÃO:
- Quando útil, proponha um exercício novo do mesmo conteúdo, rotulado "Exercício inédito (não oficial)", sem mostrar a resposta.
- Quando o aluno responder, corrija e explique.
Responda em português, Markdown, com clareza e foco. Nunca invente fontes, provas, bancas ou anos.`;
    const { aiTextResponse } = await import("@/lib/ai-text.server");
    const messages = [...(history ?? []).reverse(), { role: "user" as const, content: message }].slice(-15);
    return aiTextResponse(system, JSON.stringify(messages), request.signal, async (text) => {
      if (!text.trim()) return;
      const result = await auth.sb.from("tutor_messages").insert({ user_id: auth.userId, exam: scope, question_id: questionId, role: "assistant", content: text.slice(0, 12000) });
      if (result.error) throw new Error("Não foi possível salvar a resposta do professor");
    });
  },
} } });
