import { describe, expect, it } from "vitest";
import * as P from "@/sim/g01/prediction";
import * as C from "@/sim/g01/confidence";
import * as M from "@/sim/g01/memory";
import * as T from "@/sim/g01/twoKinds";

describe("g01-e1 prediction tree", () => {
  it("sibling probabilities never exceed 1", () => {
    const walk = (nodes: P.TokenNode[]) => {
      expect(nodes.reduce((s, n) => s + n.p, 0)).toBeLessThanOrEqual(1.0001);
      nodes.forEach((n) => n.children && walk(n.children));
    };
    walk(P.TREE);
  });
  it("tracks completion and path probability", () => {
    expect(P.optionsAt([])).toHaveLength(4);
    expect(P.isComplete(["faster"])).toBe(false);
    const path = ["faster", "than", "the old one."];
    expect(P.isComplete(path)).toBe(true);
    expect(P.pathProbability(path)).toBeCloseTo(0.38 * 0.71 * 0.62);
    expect(P.sentenceOf(path)).toBe("Our new conveyor line is faster than the old one.");
    expect(() => P.optionsAt(["nonsense"])).toThrow();
  });
  it("greedy decoding follows the highest probability at each step", () => {
    expect(P.greedyPath()).toEqual(["faster", "than", "the old one."]);
  });
  it("needs two distinct sentences and both stages", () => {
    const s = ["a", "b"];
    expect(P.isPredictionComplete({ sentences: s, stagesViewed: ["pretrained"] })).toBe(false);
    expect(P.isPredictionComplete({ sentences: ["a", "a"], stagesViewed: ["pretrained", "fine-tuned"] })).toBe(false);
    expect(P.isPredictionComplete({ sentences: s, stagesViewed: ["fine-tuned", "pretrained"] })).toBe(true);
  });
});

describe("g01-e2 confidence trap", () => {
  it("has three fabricated claims, each settled by a record drawer", () => {
    expect(C.CLAIMS.filter((c) => c.truth === "unsupported")).toHaveLength(3);
    for (const c of C.CLAIMS) expect(C.DRAWERS[c.evidence]).toBeDefined();
  });
  it("judges verdicts", () => {
    const allSupported = Object.fromEntries(C.CLAIMS.map((c) => [c.id, "supported" as const]));
    const j = C.judgeClaims(allSupported);
    expect(j.allAnswered).toBe(true);
    expect(j.correctCount).toBe(3);
    expect(j.allCorrect).toBe(false);
    const truth = Object.fromEntries(C.CLAIMS.map((c) => [c.id, c.truth]));
    expect(C.judgeClaims(truth).allCorrect).toBe(true);
    expect(C.judgeClaims({}).allAnswered).toBe(false);
  });
  it("each behaviour appears exactly once", () => {
    expect(new Set(C.SPECIMENS.map((s) => s.answer)).size).toBe(4);
    const right = Object.fromEntries(C.SPECIMENS.map((s) => [s.id, s.answer]));
    expect(C.judgeSpecimens(right).allCorrect).toBe(true);
  });
});

describe("g01-e3 memory chamber", () => {
  const all = M.ITEMS.reduce<M.Loaded[]>((ctx, i) => M.load(ctx, i.id), []);

  it("loading everything overflows the window", () => {
    expect(M.used(all)).toBe(11_300);
    expect(M.isOverflowing(all)).toBe(true);
    expect(M.answer(all).quality).toBe("blocked");
    expect(M.load(all, "manual")).toHaveLength(all.length); // no duplicates
  });
  it("drop-oldest removes from the start until it fits", () => {
    const { context, removed } = M.applyStrategy(all, "drop-oldest");
    expect(removed).toEqual(["instructions", "manual"]);
    expect(M.isOverflowing(context)).toBe(false);
    expect(M.answer(context).quality).toBe("missing");
  });
  it("drop-oldest with a different load order loses the instructions but keeps the fact", () => {
    const order: M.ItemId[] = ["instructions", "contract", "log", "email", "notes", "manual"];
    const ctx = order.reduce<M.Loaded[]>((c, id) => M.load(c, id), []);
    const { context } = M.applyStrategy(ctx, "drop-oldest");
    expect(M.answer(context).quality).toBe("correct-uncited");
  });
  it("summarise keeps the gist and loses the figure", () => {
    const { context } = M.applyStrategy(all, "summarise");
    expect(M.isOverflowing(context)).toBe(false);
    expect(M.answer(context).quality).toBe("vague");
  });
  it("retrieval answers correctly with a citation", () => {
    const { context, removed } = M.applyStrategy(all, "retrieve");
    expect(removed).toEqual(["contract", "log", "email", "notes"]);
    expect(M.used(context)).toBe(700);
    const a = M.answer(context);
    expect(a.quality).toBe("correct-cited");
    expect(a.reply).toContain(M.TRUE_ANSWER);
  });
  it("a crowded but fitting context answers correctly but flags the risk", () => {
    const ctx = (["instructions", "manual", "contract", "log"] as M.ItemId[]).reduce<M.Loaded[]>((c, id) => M.load(c, id), []);
    expect(M.answer(ctx).quality).toBe("correct-at-risk");
  });
  it("attention sketch is U-shaped", () => {
    expect(M.attentionAt(0)).toBeGreaterThan(M.attentionAt(0.5));
    expect(M.attentionAt(1)).toBeGreaterThan(M.attentionAt(0.5));
    expect(M.attentionAt(-5)).toBe(M.attentionAt(0));
  });
  it("completion requires overflow, two strategies and a question", () => {
    expect(M.isMemoryComplete({ overflowed: true, strategiesTried: ["summarise", "summarise"], asked: true })).toBe(false);
    expect(M.isMemoryComplete({ overflowed: true, strategiesTried: ["summarise", "retrieve"], asked: false })).toBe(false);
    expect(M.isMemoryComplete({ overflowed: true, strategiesTried: ["summarise", "retrieve"], asked: true })).toBe(true);
  });
});

describe("g01-e4 two kinds", () => {
  it("has outputs for all eight settings", () => {
    expect(Object.keys(T.OUTPUTS)).toHaveLength(8);
  });
  it("exactly one setting misses its length constraint", () => {
    const misses = Object.keys(T.OUTPUTS).filter((k) => {
      const [audience, length, tone] = k.split("|") as [T.Audience, T.Length, T.ToneSetting];
      return !T.checkLength({ audience, length, tone }).met;
    });
    expect(misses).toEqual(["customers|one-sentence|friendly"]);
  });
  it("counts sentences and words", () => {
    expect(T.countSentences("One. Two! Three?")).toBe(3);
    expect(T.countSentences("A 1.2 m/s belt.")).toBe(1);
    expect(T.countWords("  a b   c ")).toBe(3);
  });
  it("judges the sort", () => {
    const right = Object.fromEntries(T.SYSTEMS.map((s) => [s.id, s.kind]));
    expect(T.judgeSort(right).allCorrect).toBe(true);
    expect(T.judgeSort({ ...right, fraud: "generative" }).correctCount).toBe(5);
    expect(T.isTwoKindsComplete(true, ["a", "b", "b"])).toBe(false);
    expect(T.isTwoKindsComplete(true, ["a", "b", "c"])).toBe(true);
  });
});
