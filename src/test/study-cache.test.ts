import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { studyKey } from "@/lib/study-queries";

describe("private study cache", () => {
  it("does not reuse another student's results", () => {
    const client = new QueryClient();
    client.setQueryData(studyKey("attempts", "student-a"), [{ correct: true }]);
    expect(client.getQueryData(studyKey("attempts", "student-b"))).toBeUndefined();
    expect(client.getQueryData(studyKey("attempts", "student-a"))).toEqual([{ correct: true }]);
    client.clear();
  });
  it("invalidates favorites without refetching attempts or reviews", async () => {
    const client = new QueryClient();
    for (const name of ["favorites", "attempts", "reviews"]) client.setQueryData(studyKey(name, "student-a"), []);
    await client.invalidateQueries({ queryKey: studyKey("favorites", "student-a") });
    expect(client.getQueryState(studyKey("favorites", "student-a"))?.isInvalidated).toBe(true);
    expect(client.getQueryState(studyKey("attempts", "student-a"))?.isInvalidated).toBe(false);
    expect(client.getQueryState(studyKey("reviews", "student-a"))?.isInvalidated).toBe(false);
    client.clear();
  });
});