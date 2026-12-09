import { describe, expect, it } from "vitest";
import syllabus from "../data/esa/edital-2027.json";

describe("ESA: applicability of the supplied syllabus", () => {
  it("keeps the five common subjects available for the general area", () => {
    expect(syllabus.filter((s) => s.areas.includes("geral")).map((s) => s.id))
      .toEqual(["mat", "por", "his", "geo", "ing"]);
  });
  it("restricts musical theory to music", () => {
    expect(syllabus.find((s) => s.id === "tmu")?.areas).toEqual(["musica"]);
  });
  it("restricts nursing to health", () => {
    expect(syllabus.find((s) => s.id === "enf")?.areas).toEqual(["saude"]);
  });
});