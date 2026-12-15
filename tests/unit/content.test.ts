import { describe, expect, it } from "vitest";
import { ALL_EXHIBITS, GALLERIES, WINGS, exhibitPath, nextExhibit, nextGallery } from "@/content";
import { GALLERY_IDS } from "@/content/types";
import { ALL_EXHIBIT_IDS } from "@/lib/progress/derive";

const words = (s: string) => s.trim().split(/\s+/).length;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+(?=[A-Z“"])/).filter(Boolean).length;

describe("A Day in Your Life — structure", () => {
  it("five wings, two galleries each, ten galleries in day order", () => {
    expect(WINGS).toHaveLength(5);
    expect([...WINGS.flatMap((w) => w.galleries)].sort()).toEqual([...GALLERY_IDS]);
    expect(GALLERIES.map((g) => g.id)).toEqual([...GALLERY_IDS]);
    expect(GALLERIES.map((g) => g.title)).toEqual([
      "Wake Up", "Work Out", "Get Ready", "Eat Breakfast", "Start Work",
      "Fix a Problem", "Travel Back Home", "Cook Dinner", "Play a Game", "Get Ready to Sleep",
    ]);
    expect(GALLERIES.map((g) => g.time)).toEqual([
      "6:00 AM", "6:30 AM", "7:30 AM", "8:00 AM", "9:00 AM", "2:00 PM", "5:30 PM", "7:00 PM", "8:30 PM", "10:30 PM",
    ]);
    for (const g of GALLERIES) expect(WINGS.find((w) => w.id === g.wingId)?.galleries).toContain(g.id);
    for (const key of ["slug", "accent", "motif", "title"] as const) expect(new Set(GALLERIES.map((g) => g[key])).size).toBe(10);
    expect(new Set(GALLERIES.map((g) => g.badge.name)).size).toBe(10);
  });

  it("forty exhibits, four per gallery, with consistent IDs and unique paths", () => {
    expect(ALL_EXHIBITS).toHaveLength(40);
    expect(ALL_EXHIBITS.map((e) => e.id)).toEqual([...ALL_EXHIBIT_IDS]);
    for (const g of GALLERIES) {
      g.exhibits.forEach((e, i) => {
        expect(e.galleryId).toBe(g.id);
        expect(e.number).toBe(i + 1);
        expect(e.slug).toMatch(/^[a-z0-9-]+$/);
      });
    }
    expect(new Set(ALL_EXHIBITS.map(exhibitPath)).size).toBe(40);
  });

  it("journey links run through the day", () => {
    expect(nextGallery(GALLERIES[0]!)?.id).toBe("g02");
    expect(nextGallery(GALLERIES[9]!)).toBeNull();
    expect(nextExhibit(GALLERIES[0]!.exhibits[0])?.id).toBe("g01-e2");
    expect(nextExhibit(GALLERIES[0]!.exhibits[3])).toBeNull();
  });
});

describe("A Day in Your Life — minimal, child-friendly copy", () => {
  it("no old storyline remains", () => {
    const text = JSON.stringify(GALLERIES);
    expect(text).not.toMatch(/\b(Nova|Atlas|Maya|Alex|Sarah|Kestrel)\b/);
  });

  it("short titles, one-sentence prompts and scenes, one-or-two-sentence takeaways", () => {
    for (const g of GALLERIES) {
      expect(sentences(g.scene), g.id).toBeLessThanOrEqual(2);
      expect(sentences(g.goal), g.id).toBe(1);
      expect(words(g.goal), g.id).toBeLessThanOrEqual(8);
      expect(sentences(g.summary), g.id).toBeLessThanOrEqual(2);
    }
    for (const e of ALL_EXHIBITS) {
      expect(words(e.title), e.id).toBeLessThanOrEqual(7);
      if (e.prompt) expect(sentences(e.prompt), e.id).toBe(1);
      expect(sentences(e.learn), e.id).toBeLessThanOrEqual(2);
      // Everyday words first: a takeaway never opens with the technical term.
      expect(e.learn.startsWith("*"), e.id).toBe(false);
      expect((e.deeper ?? []).length, e.id).toBeLessThanOrEqual(3);
    }
  });

  it("most takeaways name the AI idea they were about", () => {
    expect(ALL_EXHIBITS.filter((e) => /\*[^*]+\*/.test(e.learn)).length).toBeGreaterThanOrEqual(30);
  });

  it("experiences, not quizzes: no answer keys or scores in the content", () => {
    const text = JSON.stringify(GALLERIES);
    expect(text).not.toMatch(/"(verdict|correct|mistake|options|activity)"/);
    expect(text.toLowerCase()).not.toMatch(/\b(quiz|score|correct answer|wrong answer)\b/);
  });

  it("never claims certification", () => {
    expect(JSON.stringify(GALLERIES).toLowerCase()).not.toMatch(/\bcertified (ai|forward|fde|professional)/);
  });
});
