import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { contentFor } from "@/lib/exams";
import { scopeSchema, validateGeneratedBatch } from "@/lib/generated-schema";

const requestSchema = z.object({ exam: scopeSchema, subject: z.string().max(50), topicId: z.string().max(160), count: z.number().int().min(1).max(30), difficulty: z.enum(["facil", "medio", "dificil"]), kind: z.enum(["multiple_choice", "true_false"]) });
export const Route = createFileRoute("/api/generate")({ server: { handlers: { POST: async ({ request }) => {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return new Response("Não autenticado", { status: 401 });
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return new Response("Serviço indisponível", { status: 503 });
  const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` }, fetch: (input, init) => { const h = new Headers(init?.headers); h.set("apikey", key); if (h.get("Authorization") === `Bearer ${key}`) h.set("Authorization", `Bearer ${token}`); return fetch(input, { ...init, headers: h }); } } });
  const { data: auth, error } = await sb.auth.getUser(token);
  if (error || !auth.user) return new Response("Não autenticado", { status: 401 });
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response("Seleção inválida", { status: 400 });
  const data = parsed.data;
  const exam = contentFor(data.exam);
  const subject = exam.subjects.find((s) => s.id === data.subject);
  const topic = subject?.topics.find((t) => t.id === data.topicId || t.subtopics.some((st) => st.id === data.topicId));
  if (!subject || !topic) return new Response("Conteúdo fora do edital selecionado", { status: 400 });
  const subtopic = topic.subtopics.find((t) => t.id === data.topicId);
  const userId = auth.user.id;
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({ async start(controller) {
    const send = (v: unknown) => controller.enqueue(encoder.encode(JSON.stringify(v) + "\n"));
    try {
      const { streamResponse } = await import("@lovable.dev/ai-gateway");
      const schema = { type: "object", properties: { questions: { type: "array", items: { type: "object", properties: { statement: { type: "string" }, options: { type: "object", properties: Object.fromEntries((data.kind === "true_false" ? ["A", "B"] : ["A", "B", "C", "D", "E"]).map((k) => [k, { type: "string" }])), required: data.kind === "true_false" ? ["A", "B"] : ["A", "B", "C", "D", "E"], additionalProperties: false }, answer: { type: "string" }, explanation: { type: "string" } }, required: ["statement", "options", "answer", "explanation"], additionalProperties: false } } }, required: ["questions"], additionalProperties: false };
      const brief = `Concurso ${exam.name}, área ${exam.area}. Fonte: ${exam.source.title}. Matéria ${subject.name}. Conteúdo EXCLUSIVO: ${subtopic?.title ?? topic.title}. Programa: ${subtopic ? subtopic.title : topic.subtopics.map((t) => t.title).join("; ")}. Quantidade ${data.count}. Dificuldade ${data.difficulty}. Tipo ${data.kind}. ${data.kind === "true_false" ? 'A=Verdadeiro; B=Falso.' : 'Cinco alternativas A a E, só uma correta.'} Estilo ${exam.concurso === "pmerj" ? "FGV PMERJ Soldado" : "ESA área " + exam.area}. Nunca alegue que são oficiais. Não repetir enunciados nem alternativas. Explicações: raciocínio passo a passo, análise de TODAS as alternativas, teoria, regras, exceções e pegadinhas.`;
      let text = "";
      for (const phase of ["Criando exercícios…", "Conferindo gabaritos e alternativas…"]) {
        send({ phase });
        const stream = await streamResponse({ model: "openai/gpt-6-astra", instructions: "Você é um professor de concursos militares. Responda em JSON conforme o esquema. Resolva cada questão independentemente, garanta uma única alternativa correta e corrija qualquer erro. Todo exercício é inédito (não oficial).", input: text ? `Revise e corrija este lote, sem alterar seu conteúdo específico nem quantidade. ${brief}\n${text}` : brief, reasoning: { effort: "low" }, text: { format: { type: "json_schema", name: "exercises", strict: true, schema } } }, { signal: request.signal });
        text = "";
        for await (const event of stream) {
          if (event.type === "response.output_text.delta") text += event.delta;
          if (event.type === "response.failed" || event.type === "response.incomplete" || event.type === "error") throw new Error("Geração incompleta");
        }
        validateGeneratedBatch(JSON.parse(text), data.count, data.kind);
      }
      const questions = validateGeneratedBatch(JSON.parse(text), data.count, data.kind);
      const rows = questions.map((q) => ({ id: `gen-${crypto.randomUUID()}`, user_id: userId, exam: data.exam, subject: data.subject, topic_id: data.topicId, difficulty: data.difficulty, kind: data.kind, payload: { statement: q.statement, options: q.options, answer: q.answer }, explanation: q.explanation }));
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const saved = await supabaseAdmin.from("generated_questions").insert(rows);
      if (saved.error) throw new Error("Não foi possível salvar");
      send({ ids: rows.map((r) => r.id) });
    } catch (error) { console.error("Exercise generation failed", error); send({ error: "Não foi possível concluir a geração. Sua seleção foi preservada; tente novamente." }); }
    finally { controller.close(); }
  } });
  return new Response(body, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store" } });
} } } });