import { describe, expect, it } from "vitest";
import { GALLERIES } from "@/content";
import { LEGACY, legacyRedirects } from "@/content/legacy";

describe("legacy links", () => {
  it("map every old gallery and exhibit to the gallery and exhibit in the same position", () => {
    expect(LEGACY).toHaveLength(10);
    LEGACY.forEach(([, ng, oes, nes], i) => {
      const g = GALLERIES[i]!;
      expect(ng).toBe(g.slug);
      expect(nes).toEqual(g.exhibits.map((e) => e.slug));
      expect(oes).toHaveLength(4);
    });
    expect(legacyRedirects()).toHaveLength(50);
  });
});
