import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { contentFor } from "@/lib/exams";
import { normalizeQuestionText, scopeSchema, validateGeneratedBatch } from "@/lib/generated-schema";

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
  const previousStatements: string[] = [];
  for (let from = 0; ; from += 500) {
    const { data: previousRows, error: previousError } = await sb.from("generated_questions")
      .select("payload")
      .eq("user_id", userId)
      .eq("exam", data.exam)
      .eq("subject", data.subject)
      .order("created_at", { ascending: false })
      .range(from, from + 499);
    if (previousError) return new Response("Não foi possível consultar seu banco para evitar repetições.", { status: 503 });
    previousStatements.push(...(previousRows ?? []).flatMap((row) => {
      const payload = row.payload;
      if (typeof payload !== "object" || payload === null || !("statement" in payload) || typeof payload.statement !== "string") return [];
      return [payload.statement];
    }));
    if ((previousRows ?? []).length < 500) break;
  }
  const normalizeStatement = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").replace(/[^a-z0-9]+/g, " ").trim();
  const previousSet = new Set(previousStatements.map(normalizeStatement));
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({ async start(controller) {
    const send = (v: unknown) => controller.enqueue(encoder.encode(JSON.stringify(v) + "\n"));
    try {
      const { streamResponse } = await import("@lovable.dev/ai-gateway");
      const schema = { type: "object", properties: { questions: { type: "array", items: { type: "object", properties: { statement: { type: "string" }, options: { type: "object", properties: Object.fromEntries((data.kind === "true_false" ? ["A", "B"] : ["A", "B", "C", "D", "E"]).map((k) => [k, { type: "string" }])), required: data.kind === "true_false" ? ["A", "B"] : ["A", "B", "C", "D", "E"], additionalProperties: false }, answer: { type: "string" }, explanation: { type: "string" } }, required: ["statement", "options", "answer", "explanation"], additionalProperties: false } } }, required: ["questions"], additionalProperties: false };
      const brief = `Concurso ${exam.name}, área ${exam.area}. Fonte programática: ${exam.source.title}. Matéria: ${subject.name}. Conteúdo EXCLUSIVO desta lista: ${subtopic?.title ?? topic.title}. Programa relacionado: ${subtopic ? subtopic.title : topic.subtopics.map((t) => t.title).join("; ")}. Quantidade exata: ${data.count}. Dificuldade: ${data.difficulty}. Tipo: ${data.kind}. ${data.kind === "true_false" ? 'A=Verdadeiro; B=Falso.' : 'Cinco alternativas A a E, apenas uma correta.'} Estilo de cobrança: ${exam.concurso === "pmerj" ? "FGV PMERJ Soldado" : "ESA área " + exam.area}. São questões autorais inéditas, nunca oficiais. Cada questão deve avaliar uma habilidade ou aspecto diferente do conteúdo; varie contexto, raciocínio e formulação. Evite perguntas triviais, enunciados vagos, pistas gramaticais, alternativas absurdas, pegadinhas ambíguas e conteúdo fora do edital. Distratores devem ser plausíveis e representar erros reais de compreensão. A explicação deve ensinar: fundamento teórico, resolução passo a passo, análise individual de cada alternativa e motivo preciso de estar certa ou errada. Não invente leis, artigos, súmulas, datas, citações ou fontes.${previousStatements.length ? ` Não reutilize nem parafraseie estas questões já existentes no banco desta matéria: ${previousStatements.slice(0, 40).map((s, i) => `${i + 1}) ${s.slice(0, 220)}`).join(" | ")}` : ""}`;
      let text = "";
      for (const phase of ["Criando exercícios…", "Conferindo gabaritos e alternativas…"]) {
        send({ phase });
        const stream = await streamResponse({ model: "openai/gpt-6-astra", instructions: "Você é um professor de concursos militares. Responda em JSON conforme o esquema. Resolva cada questão independentemente, garanta uma única alternativa correta e corrija qualquer erro. Todo exercício é inédito (não oficial).", input: text ? `Revise e corrija este lote, sem alterar seu conteúdo específico nem quantidade. ${brief}\n${text}` : brief, reasoning: { effort: "low" }, text: { format: { type: "json_schema", name: "exercises", strict: true, schema } } }, { signal: request.signal });
        text = "";
        for await (const event of stream) {
          if (event.type === "response.output_text.delta") text += event.delta;
          if (event.type === "response.incomplete") throw new Error("Geração incompleta");
        }
        validateGeneratedBatch(JSON.parse(text), data.count, data.kind);
      }
      const questions = validateGeneratedBatch(JSON.parse(text), data.count, data.kind);
      for (const question of questions) {
        const normalized = normalizeQuestionText(question.statement);
        if (previousSet.has(normalized)) throw new Error("O lote contém uma questão repetida do seu banco. Tente gerar novamente para obter questões diferentes.");
        previousSet.add(normalized);
      }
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