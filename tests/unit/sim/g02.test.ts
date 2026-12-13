import { describe, expect, it } from "vitest";
import * as D from "@/sim/g02/delegation";
import * as I from "@/sim/g02/instructions";
import * as R from "@/sim/g02/review";
import * as J from "@/sim/g02/journey";

const bestPlacement = () => Object.fromEntries(D.TASKS.map((t) => [t.id, (Object.keys(t.ratings) as D.Tray[]).find((k) => t.ratings[k] === "best")!]));

describe("g02-e1 delegation desk", () => {
  it("has eight tasks, each with exactly one best tray", () => {
    expect(D.TASKS).toHaveLength(8);
    for (const t of D.TASKS) expect(Object.values(t.ratings).filter((r) => r === "best")).toHaveLength(1);
  });
  it("passes only when everything is placed and nothing is unsafe", () => {
    expect(D.judgeDesk({}).passed).toBe(false);
    const best = bestPlacement();
    const j = D.judgeDesk(best);
    expect(j).toMatchObject({ allPlaced: true, unsafe: 0, best: 8, passed: true });
    const unsafe = D.judgeDesk({ ...best, salaries: "atlas", contract: "atlas" });
    expect(unsafe.unsafe).toBe(2);
    expect(unsafe.passed).toBe(false);
  });
  it("acceptable (non-best) placements still pass", () => {
    const j = D.judgeDesk({ ...bestPlacement(), invoices: "human" });
    expect(j.passed).toBe(true);
    expect(j.best).toBe(7);
  });
  it("every task that is unsafe somewhere is unsafe with Atlas alone", () => {
    for (const t of D.TASKS) if (Object.values(t.ratings).includes("unsafe")) expect(t.ratings.atlas).toBe("unsafe");
  });
});

describe("g02-e2 instruction studio", () => {
  const full: I.Brief = { goal: true, context: true, constraints: true, example: true, success: true };
  it("the vague brief produces a long, generic draft", () => {
    const d = I.draftFor(I.EMPTY_BRIEF);
    expect(d.headline).toBe("Safety Meeting");
    expect(d.long).toBe(true);
    expect(I.promptFor(I.EMPTY_BRIEF)).toBe(I.VAGUE_REQUEST);
  });
  it("each ingredient changes the draft deterministically", () => {
    expect(I.draftFor({ ...I.EMPTY_BRIEF, context: true }).lines.join(" ")).toContain("Training Room B");
    expect(I.wordCount(I.draftFor({ ...I.EMPTY_BRIEF, constraints: true }))).toBeLessThan(I.wordCount(I.draftFor(I.EMPTY_BRIEF)));
    expect(I.draftFor({ ...I.EMPTY_BRIEF, success: true }).lines.at(-1)).toContain("confirmed");
    expect(I.draftFor(full)).toEqual(I.draftFor(full));
  });
  it("completion needs all five ingredients and the comparison", () => {
    expect(I.isStudioComplete(full, false)).toBe(false);
    expect(I.isStudioComplete({ ...full, example: false }, true)).toBe(false);
    expect(I.isStudioComplete(full, true)).toBe(true);
    expect(I.qualityChecks(full).every((c) => c.met)).toBe(true);
  });
});

describe("g02-e3 review room", () => {
  const correct = Object.fromEntries(R.MEMO.filter((s) => s.issue).map((s) => [s.id, s.issue!]));
  it("has five planted problems of five different kinds", () => {
    const issues = R.MEMO.filter((s) => s.issue).map((s) => s.issue);
    expect(new Set(issues).size).toBe(5);
  });
  it("the planted calculation error really is wrong", () => {
    expect(1200 * 820).toBe(984_000);
    expect(R.MEMO.find((s) => s.id === "annual")!.text).toContain("948,000");
  });
  it("counts found, mistyped and false flags", () => {
    expect(R.judgeReview(correct)).toMatchObject({ found: 5, mistyped: 0, falseFlags: 0, enough: true });
    const j = R.judgeReview({ ...correct, price: "calculation", iso: "unverified" });
    expect(j).toMatchObject({ found: 4, mistyped: 1, falseFlags: 1, enough: true });
    expect(R.judgeReview({ scope: "missing", price: "assumption", annual: "calculation" }).enough).toBe(false);
  });
  it("only revising the memo is the responsible decision", () => {
    expect(R.isReviewComplete(correct, true, "revise")).toBe(true);
    expect(R.isReviewComplete(correct, true, "ship")).toBe(false);
    expect(R.isReviewComplete(correct, true, "discard")).toBe(false);
    expect(R.isReviewComplete(correct, false, "revise")).toBe(false);
  });
});

describe("g02-e4 builder's journey", () => {
  it("start order is a real shuffle and moves are safe at the edges", () => {
    expect(J.orderCorrectCount(J.START_ORDER)).toBeLessThan(6);
    expect(J.move(J.START_ORDER, 0, -1)).toEqual(J.START_ORDER);
    expect(J.move(J.START_ORDER, 5, 1)).toEqual(J.START_ORDER);
    expect(J.move(J.START_ORDER, 0, 1).slice(0, 2)).toEqual([J.START_ORDER[1], J.START_ORDER[0]]);
    expect(J.moveTo(J.START_ORDER, 0, 5).at(-1)).toBe("implementation");
  });
  it("only implementation is led by AI", () => {
    const leads = Object.fromEntries(J.CORRECT_ORDER.map((s) => [s, J.STAGES[s].lead]));
    expect(J.leadsCorrect(leads)).toBe(true);
    expect(J.CORRECT_ORDER.filter((s) => J.STAGES[s].lead === "ai")).toEqual(["implementation"]);
    expect(J.leadsCorrect({ ...leads, judgment: "ai" })).toBe(false);
  });
  it("capability needs all three foundations", () => {
    expect(J.capabilityOnline({ algorithms: true, data: true, compute: true })).toBe(true);
    expect(J.capabilityOnline({ algorithms: true, data: false, compute: true })).toBe(false);
  });
  it("completion requires order, leads, both loops and all foundations tested", () => {
    const base = { orderOk: true, leadsOk: true, loopsSeen: ["inner", "outer"] as J.LoopId[], foundationsTested: ["algorithms", "data", "compute"] as J.Foundation[] };
    expect(J.isJourneyComplete(base)).toBe(true);
    expect(J.isJourneyComplete({ ...base, loopsSeen: ["inner"] })).toBe(false);
    expect(J.isJourneyComplete({ ...base, foundationsTested: ["data", "data", "compute"] })).toBe(false);
    expect(J.isJourneyComplete({ ...base, leadsOk: false })).toBe(false);
  });
});
