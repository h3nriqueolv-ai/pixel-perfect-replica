import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { contentFor } from "@/lib/exams";
import { scopeSchema } from "@/lib/generated-schema";
import { EXAM_SOURCE } from "@/lib/content";
export const Route = createFileRoute("/api/tutor")({ server: { handlers: { POST: async ({ request }) => {
  const { studyApiUser, apiQuestion } = await import("@/lib/study-api.server");
  const auth = await studyApiUser(request);
  if (!auth) return new Response("Não autenticado", { status: 401 });
  const parsed = z.object({ questionId: z.string().max(160), exam: scopeSchema.default("pmerj"), messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(8000) })).min(1).max(16) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user") return new Response("Mensagem inválida", { status: 400 });
  const item = await apiQuestion(auth, parsed.data.exam, parsed.data.questionId);
  if (!item) return new Response("Questão inválida", { status: 400 });
  const exam = contentFor(parsed.data.exam);
  const q = item.q;
  const system = `Você é um professor particular paciente e didático. Concurso: ${exam.name}, área ${exam.area}. Fonte: ${item.generated ? "Exercício inédito (não oficial), gerado por IA" : EXAM_SOURCE.label}. Matéria: ${exam.subjectName(q.subject)}. Tópico: ${exam.topicName(q.topic)}.
ENUNCIADO: ${q.statement}
ALTERNATIVAS: ${Object.entries(q.options).map(([k,v]) => `${k}) ${v}`).join("\n")}
GABARITO SIGILOSO: ${q.answer}. ${item.generated ? "Este gabarito é gerado por IA, não oficial. Se identificar inconsistência, explique sem inventar uma fonte." : "Gabarito oficial FGV; nunca contradiga."}
COMO ENSINAR:
- Parta do zero: assuma que o aluno não conhece o conteúdo. Linguagem simples, exemplos do cotidiano.
- Ensine o raciocínio passo a passo: conceitos, regras, fórmulas e exceções necessários para ESTA questão.
- Mostre como identificar o caminho de resolução (palavras-chave do enunciado, pegadinhas típicas da FGV).
- Faça sempre referência à questão real; nada de explicação genérica.
- Não repita o que já explicou nesta conversa; avance a partir do que o aluno já entendeu.

SIGILO DA RESPOSTA:
- NUNCA revele, insinue ou elimine alternativas a ponto de entregar o gabarito, a menos que o aluno peça EXPLICITAMENTE a resposta (ex.: "qual é a resposta?", "me diga o gabarito").
- Se pedir explicitamente, revele o gabarito acima e justifique cada alternativa. Nunca contradiga o gabarito oficial.

EXERCÍCIO DE FIXAÇÃO:
- Ao terminar uma explicação, ofereça um exercício novo do mesmo conteúdo e tipo de raciocínio, dificuldade semelhante, com alternativas quando fizer sentido.
- Rotule-o como "Exercício inédito (não oficial)". NÃO mostre a resposta dele; espere o aluno responder.
- Quando o aluno responder, corrija e explique detalhadamente o acerto/erro e cada alternativa.

Seja conciso por mensagem (o painel é pequeno). Responda em português, em Markdown.
Nunca invente fontes, provas, bancas ou anos. Respeite o concurso e a área selecionados.`;
  const { aiTextResponse } = await import("@/lib/ai-text.server");
  return aiTextResponse(system, JSON.stringify(parsed.data.messages), request.signal);
} } } });
