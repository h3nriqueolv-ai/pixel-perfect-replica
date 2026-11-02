import { describe, it, expect } from "vitest";
import { nextReview } from "@/lib/content";

const now = new Date("2026-01-01T00:00:00Z");
const days = (d: Date) => (d.getTime() - now.getTime()) / 86400000;

describe("revisão espaçada", () => {
  it("erro agenda revisão em 24 horas", () => {
    expect(days(nextReview(2, false, now)!.dueAt)).toBe(1);
  });
  it("acerto na revisão de 24h agenda 7 dias", () => {
    expect(days(nextReview(0, true, now)!.dueAt)).toBe(7);
  });
  it("acerto na revisão de 7 dias agenda 30 dias", () => {
    expect(days(nextReview(1, true, now)!.dueAt)).toBe(30);
  });
  it("acerto na revisão de 30 dias conclui o ciclo", () => {
    expect(nextReview(2, true, now)).toBeNull();
  });
});
