import { describe, expect, it } from "vitest";
import { ALL_EXHIBITS, GALLERIES, WINGS, exhibitPath, nextExhibit, nextGallery } from "@/content";
import { GALLERY_IDS } from "@/content/types";
import { ALL_EXHIBIT_IDS } from "@/lib/progress/derive";

const DRAFT = /DRAFT/;

describe("museum content integrity", () => {
  it("has five wings with two galleries each, covering all ten galleries once", () => {
    expect(WINGS).toHaveLength(5);
    const ids = WINGS.flatMap((w) => w.galleries);
    expect([...ids].sort()).toEqual([...GALLERY_IDS]);
    for (const g of GALLERIES) expect(WINGS.find((w) => w.id === g.wingId)?.galleries).toContain(g.id);
  });

  it("has ten galleries in order with unique slugs, accents and motifs", () => {
    expect(GALLERIES.map((g) => g.id)).toEqual([...GALLERY_IDS]);
    GALLERIES.forEach((g, i) => expect(g.number).toBe(i + 1));
    for (const key of ["slug", "accent", "motif", "title"] as const) {
      expect(new Set(GALLERIES.map((g) => g[key])).size).toBe(10);
    }
  });

  it("has forty exhibits, four per gallery, with consistent IDs and unique slugs per gallery", () => {
    expect(ALL_EXHIBITS).toHaveLength(40);
    expect(ALL_EXHIBITS.map((e) => e.id)).toEqual([...ALL_EXHIBIT_IDS]);
    for (const g of GALLERIES) {
      expect(new Set(g.exhibits.map((e) => e.slug)).size).toBe(4);
      g.exhibits.forEach((e, i) => {
        expect(e.galleryId).toBe(g.id);
        expect(e.number).toBe(i + 1);
        expect(e.slug).toMatch(/^[a-z0-9-]+$/);
      });
    }
    expect(new Set(ALL_EXHIBITS.map(exhibitPath)).size).toBe(40);
  });

  it("every gallery has an original story, outcome, reflection and stamp", () => {
    for (const g of GALLERIES) {
      expect(g.story.lines.length).toBeGreaterThanOrEqual(3);
      expect(g.story.lines.length).toBeLessThanOrEqual(6);
      for (const s of [g.arrival, g.atmosphere, g.learningOutcome, g.reflection, g.onward, g.stamp.label, g.stamp.motto]) {
        expect(s.length).toBeGreaterThan(5);
      }
      expect(g.atlas.level).toBe(g.number);
    }
  });

  it("no exhibit is left as a draft: every one has objective, criteria, concepts, revelation, deeper terms and takeaway", () => {
    const drafts: string[] = [];
    for (const e of ALL_EXHIBITS) {
      const text = JSON.stringify(e);
      if (DRAFT.test(text)) drafts.push(e.id);
    }
    expect(drafts, `Draft exhibits remaining: ${drafts.join(", ")}`).toEqual([]);
    for (const e of ALL_EXHIBITS) {
      expect(e.objective.length, e.id).toBeGreaterThan(20);
      expect(e.completionCriteria.length, e.id).toBeGreaterThan(10);
      expect(e.sourceConcepts.length, e.id).toBeGreaterThan(0);
      expect(e.learningObjectives.length, e.id).toBeGreaterThan(0);
      expect(e.revelation.body.length, e.id).toBeGreaterThanOrEqual(2);
      expect(e.deeper.length, e.id).toBeGreaterThanOrEqual(2);
      expect(e.takeaway.length, e.id).toBeGreaterThan(10);
    }
  });

  it("never claims certification", () => {
    const text = JSON.stringify(GALLERIES).toLowerCase();
    expect(text).not.toMatch(/\bcertified (ai|forward|fde|professional)/);
  });

  it("sequential journey links are valid", () => {
    expect(nextGallery(GALLERIES[9]!)).toBeNull();
    expect(nextGallery(GALLERIES[0]!)?.id).toBe("g02");
    expect(nextExhibit(GALLERIES[0]!.exhibits[3])).toBeNull();
    expect(nextExhibit(GALLERIES[0]!.exhibits[0])?.id).toBe("g01-e2");
  });
});
