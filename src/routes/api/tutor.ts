import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { EXAM_SOURCE, questionById, subjectName } from "@/lib/content";

const MODEL = "openai/gpt-6-astra";
const MAX_TURNS = 16;

function systemFor(questionId: string) {
  const q = questionById(questionId)!;
  const opts = Object.entries(q.options).map(([k, v]) => `${k}) ${v}`).join("\n");
  const key = q.annulled ? "ANULADA pela banca" : q.answer;
  return `Você é um professor particular paciente e didático, acompanhando um aluno que está resolvendo AGORA esta questão oficial da prova de Soldado PMERJ (${EXAM_SOURCE.banca} ${EXAM_SOURCE.ano}, Q${q.number}).
Matéria: ${subjectName(q.subject)} — Tópico: ${q.topic}

ENUNCIADO:
${q.statement}

ALTERNATIVAS:
${opts}

GABARITO OFICIAL (SIGILOSO): ${key}

COMO ENSINAR:
- Parta do zero: assuma que o aluno não conhece o conteúdo. Linguagem simples, exemplos do cotidiano.
- Ensine o raciocínio passo a passo: conceitos, regras, fórmulas e exceções necessários para ESTA questão.
- Mostre como identificar o caminho de resolução (palavras-chave do enunciado, pegadinhas típicas da FGV).
- Faça sempre referência à questão real; nada de explicação genérica.
- Não repita o que já explicou nesta conversa; avance a partir do que o aluno já entendeu.

SIGILO DA RESPOSTA:
- NUNCA revele, insinue ou elimine alternativas a ponto de entregar o gabarito, a menos que o aluno peça EXPLICITAMENTE a resposta (ex.: "qual é a resposta?", "me diga o gabarito").
- Se pedir explicitamente, revele o gabarito oficial acima e justifique cada alternativa. Nunca contradiga o gabarito oficial.

EXERCÍCIO DE FIXAÇÃO:
- Ao terminar uma explicação, ofereça um exercício novo do mesmo conteúdo e tipo de raciocínio, dificuldade semelhante, com alternativas quando fizer sentido.
- Rotule-o como "Exercício inédito (não oficial)". NÃO mostre a resposta dele; espere o aluno responder.
- Quando o aluno responder, corrija e explique detalhadamente o acerto/erro e cada alternativa.

Seja conciso por mensagem (o painel é pequeno). Responda em português, em Markdown.`;
}

function supabaseFor(token: string) {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        h.set("apikey", key);
        if (h.get("Authorization") === `Bearer ${key}`) h.set("Authorization", `Bearer ${token}`);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

type Msg = { role: "user" | "assistant"; content: string };

export const Route = createFileRoute("/api/tutor")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
        if (!token) return new Response("Não autenticado", { status: 401 });
        const { data: u, error } = await supabaseFor(token).auth.getUser(token);
        if (error || !u.user) return new Response("Não autenticado", { status: 401 });

        const body = (await request.json().catch(() => null)) as { questionId?: string; messages?: Msg[] } | null;
        if (!body?.questionId || !questionById(body.questionId)) return new Response("Questão inválida", { status: 400 });
        const messages = (Array.isArray(body.messages) ? body.messages : [])
          .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.length <= 8000)
          .slice(-MAX_TURNS);
        if (!messages.length || messages[messages.length - 1]!.role !== "user") return new Response("Mensagem inválida", { status: 400 });

        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return new Response("IA não configurada", { status: 500 });
        const provider = createOpenAI({
          baseURL: "https://ai.gateway.lovable.dev/v1",
          apiKey,
          headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
        });

        const result = streamText({
          model: provider.responses(MODEL),
          system: systemFor(body.questionId),
          messages,
          abortSignal: request.signal,
          providerOptions: { openai: { forceReasoning: true, reasoningEffort: "low", store: false } },
        });
        return result.toTextStreamResponse();
      },
    },
  },
});
