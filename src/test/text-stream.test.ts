import { describe, expect, it, vi } from "vitest";
import { consumeTextStream } from "@/lib/text-stream";

describe("streaming without data loss", () => {
  it("preserves split UTF-8 characters and the final text while batching updates", async () => {
    const bytes = new TextEncoder().encode("Questão: ação ✓");
    const stream = new ReadableStream<Uint8Array>({ start(controller) {
      for (const byte of bytes) controller.enqueue(new Uint8Array([byte]));
      controller.close();
    } });
    const publish = vi.fn();
    expect(await consumeTextStream(stream, publish)).toBe("Questão: ação ✓");
    expect(publish).toHaveBeenLastCalledWith("Questão: ação ✓");
    expect(publish.mock.calls.length).toBeLessThan(bytes.length);
    expect(stream.locked).toBe(false);
  });
  it("cancels a pending read and releases its lock without publishing stale text", async () => {
    const cancel = vi.fn();
    const stream = new ReadableStream<Uint8Array>({ cancel });
    const abort = new AbortController();
    const publish = vi.fn();
    const result = consumeTextStream(stream, publish, abort.signal);
    abort.abort();
    await expect(result).rejects.toMatchObject({ name: "AbortError" });
    expect(cancel).toHaveBeenCalledOnce();
    expect(publish).not.toHaveBeenCalled();
    expect(stream.locked).toBe(false);
  });
});