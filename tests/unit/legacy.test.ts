import { describe, expect, it } from "vitest";
import { GALLERIES } from "@/content";
import { LEGACY, legacyRedirects } from "@/content/legacy";

describe("legacy links", () => {
  it("map every old (and quiz-edition) gallery and exhibit to the gallery and exhibit in the same position", () => {
    expect(LEGACY).toHaveLength(10);
    LEGACY.forEach(([, ng, oes, nes, qes], i) => {
      const g = GALLERIES[i]!;
      expect(ng).toBe(g.slug);
      expect(nes).toEqual(g.exhibits.map((e) => e.slug));
      expect(oes).toHaveLength(4);
      expect(qes).toHaveLength(4);
      // A quiz slug may only reappear in its own position (then it needs no redirect).
      qes.forEach((q, j) => expect(nes.indexOf(q) === -1 || nes.indexOf(q) === j).toBe(true));
    });
    expect(legacyRedirects()).toHaveLength(89);
  });
});
