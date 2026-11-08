/** Publish at most 20 updates/sec, preserving every byte and the final decoder flush. */
export async function consumeTextStream(body: ReadableStream<Uint8Array>, publish: (text: string) => void, signal?: AbortSignal) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let last = -Infinity;
  let complete = false;
  const cancel = () => { void reader.cancel().catch(() => undefined); };
  signal?.addEventListener("abort", cancel, { once: true });
  try {
    for (;;) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      const { done, value } = await reader.read();
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      if (done) break;
      text += decoder.decode(value, { stream: true });
      const now = performance.now();
      if (now - last >= 50) { last = now; publish(text); }
    }
    text += decoder.decode();
    publish(text);
    complete = true;
    return text;
  } finally {
    signal?.removeEventListener("abort", cancel);
    if (!complete) await reader.cancel().catch(() => undefined);
    reader.releaseLock();
  }
}