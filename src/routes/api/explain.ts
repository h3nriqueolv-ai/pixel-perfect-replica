import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { EXAM_SOURCE, subjectName } from "@/lib/content";
import { scopeSchema } from "@/lib/generated-schema";
const MODEL = "openai/gpt-6-astra";
const SYSTEM = `Você é um professor particular especialista em concursos policiais, preparando um aluno para a prova de Soldado da PMERJ.
Regras:
- O gabarito informado é OFICIAL (banca FGV). Nunca o contradiga; explique por que ele está correto.
- Ensine o assunto por trás da questão, com profundidade de concurso: conceitos, regras, exceções, fundamentos legais (cite artigos de lei apenas quando tiver certeza).
- Estrutura obrigatória em Markdown:
  ## Raciocínio para chegar à resposta (passo a passo)
  ## Análise de cada alternativa (A a E, dizendo por que está certa ou errada)
  ## O conteúdo por trás da questão (teoria aprofundada, regras e exceções)
  ## Pegadinhas da banca
  ## O que estudar no edital
- Se criar exemplos ou exercícios próprios, marque-os explicitamente como "Exercício inédito (não oficial)".
- Nunca invente fontes, provas, anos ou bancas.`;


export const Route = createFileRoute("/api/explain")({ server: { handlers: { POST: async ({ request }) => {
  const { studyApiUser, apiQuestion } = await import("@/lib/study-api.server");
  const auth = await studyApiUser(request);
  if (!auth) return new Response("Não autenticado", { status: 401 });
  const parsed = z.object({ questionId: z.string().max(160), exam: scopeSchema.default("pmerj") }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response("Questão inválida", { status: 400 });
  const item = await apiQuestion(auth, parsed.data.exam, parsed.data.questionId);
  if (!item) return new Response("Questão não encontrada", { status: 400 });
  if (item.generated) return new Response(item.explanation ?? "", { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  const q = item.q;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: cached } = await supabaseAdmin.from("question_explanations").select("content").eq("question_id", q.id).maybeSingle();
  if (cached?.content) return new Response(cached.content, { headers: { "content-type": "text/plain; charset=utf-8", "x-cached": "1", "cache-control": "no-store" } });
  const prompt = `Fonte: ${EXAM_SOURCE.label}. Questão ${q.number}. Matéria: ${subjectName(q.subject)} — ${q.topic}.
Enunciado: ${q.statement}
Alternativas: ${Object.entries(q.options).map(([k,v]) => `${k}) ${v}`).join("\n")}
Gabarito oficial: ${q.answer}`;
  const { aiTextResponse } = await import("@/lib/ai-text.server");
  return aiTextResponse(SYSTEM, prompt, request.signal, async (text) => {
    if (text.length < 200) return;
    const result = await supabaseAdmin.from("question_explanations").upsert({ question_id: q.id, content: text, model: MODEL });
    if (result.error) throw new Error("Não foi possível guardar a explicação");
  });
} } } });
