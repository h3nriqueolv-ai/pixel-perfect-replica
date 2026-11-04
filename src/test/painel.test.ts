import { describe, it, expect } from "vitest";
import { studyTotals, studyStreak } from "@/lib/content";

describe("studyTotals", () => {
  const s = [
    { minutes: 30, studied_on: "2026-11-04" },
    { minutes: 60, studied_on: "2026-11-02" },
    { minutes: 45, studied_on: "2026-10-31" },
  ];
  it("splits net minutes by today, week and month", () => {
    expect(studyTotals(s, "2026-11-04")).toEqual({ today: 30, week: 90, month: 90 });
  });
});

describe("studyStreak", () => {
  it("counts consecutive days ending today", () => {
    expect(studyStreak(["2026-11-04", "2026-11-03", "2026-11-01"], "2026-11-04")).toBe(2);
  });
  it("keeps the streak alive if only yesterday was studied", () => {
    expect(studyStreak(["2026-11-03", "2026-11-02"], "2026-11-04")).toBe(2);
  });
  it("is zero after a missed day", () => {
    expect(studyStreak(["2026-11-02"], "2026-11-04")).toBe(0);
  });
});
