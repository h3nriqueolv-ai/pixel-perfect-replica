import { streamResponse } from "@lovable.dev/ai-gateway";
export async function aiText(instructions: string, input: string, signal?: AbortSignal) {
  const stream = await streamResponse({ model: "openai/gpt-6-astra", instructions, input, reasoning: { effort: "low" } }, signal ? { signal } : {});
  return stream;
}
export async function aiTextResponse(instructions: string, input: string, signal: AbortSignal, finish?: (text: string) => Promise<void>) {
  const stream = await aiText(instructions, input, signal);
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let text = "";
      try {
        for await (const event of stream) {
          if (event.type === "response.output_text.delta") { text += event.delta; controller.enqueue(encoder.encode(event.delta)); }
          if (event.type === "response.failed" || event.type === "response.incomplete" || event.type === "error") throw new Error("Resposta incompleta");
        }
        if (finish) await finish(text);
        controller.close();
      } catch (error) { controller.error(error); }
    },
  });
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}