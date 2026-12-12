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
  const [officialPerformance, generatedPerformance] = await Promise.all([
    auth.sb.from("question_attempts").select("subject,correct").eq("user_id", auth.userId).eq("exam", scope).order("created_at", { ascending: false }).limit(120),
    auth.sb.from("generated_attempts").select("subject,correct").eq("user_id", auth.userId).eq("exam", scope).order("created_at", { ascending: false }).limit(120),
  ]);
  const performance = [...(officialPerformance.data ?? []), ...(generatedPerformance.data ?? [])];
  const bySubject = new Map<string, { total: number; correct: number }>();
  for (const attempt of performance) {
    const current = bySubject.get(attempt.subject) ?? { total: 0, correct: 0 };
    current.total++;
    if (attempt.correct) current.correct++;
    bySubject.set(attempt.subject, current);
  }
  const weakSubjects = [...bySubject.entries()]
    .filter(([, value]) => value.total >= 3 && value.correct / value.total < 0.7)
    .map(([id, value]) => `${exam.subjectName(id)}: ${Math.round(value.correct / value.total * 100)}% de acerto em ${value.total} tentativas`);
  const performanceContext = weakSubjects.length
    ? `\\n\\nCONTEXTO DE DESEMPENHO DO ALUNO (dados reais recentes; use com discrição, sem inventar): ${weakSubjects.join("; ")}. Quando pertinente, priorize explicações e exercícios nessas matérias, mas responda primeiro à dúvida atual.`
    : "";
  const { aiTextResponse } = await import("@/lib/ai-text.server");
  return aiTextResponse(system + performanceContext, JSON.stringify([...(history ?? []).reverse(), { role: "user", content: message }]), request.signal, async (text) => {
    if (!text) return;
    const result = await auth.sb.from("chat_messages").insert({ user_id: auth.userId, exam: scope, role: "assistant", content: text });
    if (result.error) throw new Error("Não foi possível salvar a resposta");
  });
} } } });
