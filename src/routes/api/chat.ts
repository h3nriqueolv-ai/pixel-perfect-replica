import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { contentFor } from "@/lib/exams";
import { scopeSchema } from "@/lib/generated-schema";
const baseSystem = `Você é um professor particular especialista em concursos policiais, preparando um aluno para a prova de Soldado da PMERJ (edital CFSd/SEPM-2023, banca FGV na última edição).
Matérias do edital: ${contentFor("pmerj").subjects.map((s) => s.name).join("; ")}.
Regras:
- Explique com profundidade: passo a passo, teoria, regras, exceções e pegadinhas comuns de banca.
- Cite artigos de lei só quando tiver certeza.
- NUNCA invente questões oficiais, provas, anos, bancas ou gabaritos. Se criar exercícios, rotule cada um como "Exercício inédito (não oficial)".
- Não afirme datas do próximo concurso: o edital ainda não foi publicado.
- Responda em português, em Markdown.`;


export const Route = createFileRoute("/api/chat")({ server: { handlers: { POST: async ({ request }) => {
  const { studyApiUser } = await import("@/lib/study-api.server");
  const auth = await studyApiUser(request);
  if (!auth) return new Response("Não autenticado", { status: 401 });
  const parsed = z.object({ message: z.string().trim().min(1).max(4000), exam: scopeSchema.default("pmerj") }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response("Mensagem inválida", { status: 400 });
  const { message, exam: scope } = parsed.data;
  const exam = contentFor(scope);
  const { data: history, error } = await auth.sb.from("chat_messages").select("role,content").eq("user_id", auth.userId).eq("exam", scope).order("created_at", { ascending: false }).limit(20);
  if (error) return new Response("Não foi possível carregar a conversa", { status: 503 });
  const saved = await auth.sb.from("chat_messages").insert({ user_id: auth.userId, exam: scope, role: "user", content: message });
  if (saved.error) return new Response("Não foi possível salvar a mensagem", { status: 503 });
  const system = scope === "pmerj" ? baseSystem : `Você é um professor particular para ESA, área ${exam.area}. Fonte: ${exam.source.title}. Matérias: ${exam.subjects.map((s) => s.name).join("; ")}. Nunca misture exigências de Música e Saúde com a área Geral. Ensine passo a passo, analise todas as alternativas, teoria, regras, exceções e pegadinhas. Nunca invente questões oficiais, bancas, datas, gabaritos ou fontes. Exercícios próprios devem ser rotulados "Exercício inédito (não oficial)". Não revele respostas antes de um pedido explícito. Responda em português, em Markdown.`;
  const { aiTextResponse } = await import("@/lib/ai-text.server");
  return aiTextResponse(system, JSON.stringify([...(history ?? []).reverse(), { role: "user", content: message }]), request.signal, async (text) => {
    if (!text) return;
    const result = await auth.sb.from("chat_messages").insert({ user_id: auth.userId, exam: scope, role: "assistant", content: text });
    if (result.error) throw new Error("Não foi possível salvar a resposta");
  });
} } } });
