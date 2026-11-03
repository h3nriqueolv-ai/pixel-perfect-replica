import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { SUBJECTS } from "@/lib/content";

const MODEL = "openai/gpt-6-astra";

const SYSTEM = `Você é um professor particular especialista em concursos policiais, preparando um aluno para a prova de Soldado da PMERJ (edital CFSd/SEPM-2023, banca FGV na última edição).
Matérias do edital: ${SUBJECTS.map((s) => s.name).join("; ")}.
Regras:
- Explique com profundidade: passo a passo, teoria, regras, exceções e pegadinhas comuns de banca.
- Cite artigos de lei só quando tiver certeza.
- NUNCA invente questões oficiais, provas, anos, bancas ou gabaritos. Se criar exercícios, rotule cada um como "Exercício inédito (não oficial)".
- Não afirme datas do próximo concurso: o edital ainda não foi publicado.
- Responda em português, em Markdown.`;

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

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
        if (!token) return new Response("Não autenticado", { status: 401 });
        const sb = supabaseFor(token);
        const { data: u, error } = await sb.auth.getUser(token);
        if (error || !u.user) return new Response("Não autenticado", { status: 401 });
        const userId = u.user.id;

        const body = (await request.json().catch(() => null)) as { message?: string } | null;
        const message = body?.message?.trim();
        if (!message || message.length > 4000) return new Response("Mensagem inválida", { status: 400 });

        const { data: hist } = await sb.from("chat_messages").select("role,content").order("created_at", { ascending: false }).limit(20);
        await sb.from("chat_messages").insert({ user_id: userId, role: "user", content: message });

        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return new Response("IA não configurada", { status: 500 });
        const provider = createOpenAI({
          baseURL: "https://ai.gateway.lovable.dev/v1",
          apiKey,
          headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
        });

        const messages = [
          ...(hist ?? []).reverse().map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
          { role: "user" as const, content: message },
        ];

        const result = streamText({
          model: provider.responses(MODEL),
          system: SYSTEM,
          messages,
          abortSignal: request.signal,
          providerOptions: { openai: { store: false, reasoningEffort: "low" } },
          onFinish: async ({ text }) => {
            if (text) await sb.from("chat_messages").insert({ user_id: userId, role: "assistant", content: text });
          },
        });
        return result.toTextStreamResponse();
      },
    },
  },
});
