import { describe, it, expect } from "vitest";
import { planSummary } from "@/lib/content";

describe("planSummary", () => {
  const today = new Date("2026-11-04T12:00:00Z"); // Wednesday
  const goal = { daily_minutes: 120, study_days: [1, 2, 3, 4, 5, 6] };
  it("counts missed planned minutes on past days as debt", () => {
    const r = planSummary([{ minutes: 60, studied_on: "2026-11-02" }], goal, today);
    expect(r.lateDays).toBe(2); // Mon short by 60, Tue nothing
    expect(r.debtMinutes).toBe(180);
  });
  it("weekly goal is daily goal times planned days", () => {
    expect(planSummary([], goal, today).weekGoal).toBe(720);
  });
});
