import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { questionById, subjectName, EXAM_SOURCE } from "@/lib/content";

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

export const Route = createFileRoute("/api/explain")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
        if (!token) return new Response("Não autenticado", { status: 401 });
        const sb = supabaseFor(token);
        const { data: userData, error: userErr } = await sb.auth.getUser(token);
        if (userErr || !userData.user) return new Response("Não autenticado", { status: 401 });

        const body = (await request.json().catch(() => null)) as { questionId?: string } | null;
        const q = body?.questionId ? questionById(body.questionId) : undefined;
        if (!q) return new Response("Questão não encontrada", { status: 400 });

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: cached } = await supabaseAdmin
          .from("question_explanations")
          .select("content")
          .eq("question_id", q.id)
          .maybeSingle();
        if (cached?.content) {
          return new Response(cached.content, { headers: { "content-type": "text/plain; charset=utf-8", "x-cached": "1" } });
        }

        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return new Response("IA não configurada", { status: 500 });

        const provider = createOpenAI({
          baseURL: "https://ai.gateway.lovable.dev/v1",
          apiKey,
          headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
        });

        const prompt = `Fonte: ${EXAM_SOURCE.label}. Questão ${q.number}.
Matéria do edital: ${subjectName(q.subject)} — assunto: ${q.topic}.

Enunciado:
${q.statement}

Alternativas:
${Object.entries(q.options).map(([k, v]) => `${k}) ${v}`).join("\n")}

Gabarito oficial: ${q.answer}`;

        const result = streamText({
          model: provider.responses(MODEL),
          system: SYSTEM,
          prompt,
          abortSignal: request.signal,
          providerOptions: {
            openai: {
              store: false,
              forceReasoning: true,
              reasoningEffort: "low",
              reasoningSummary: "auto",
              include: ["reasoning.encrypted_content"],
            },
          },
          onFinish: async ({ text }) => {
            if (!text || text.length < 200) return;
            await supabaseAdmin
              .from("question_explanations")
              .upsert({ question_id: q.id, content: text, model: MODEL });
          },
        });
        return result.toTextStreamResponse();
      },
    },
  },
});
