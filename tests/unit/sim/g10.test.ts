import { describe, expect, it } from "vitest";
import * as B from "@/sim/g10/blueprint";
import * as J from "@/sim/g10/jcurve";
import * as A from "@/sim/g10/adoption";
import * as T from "@/sim/g10/transformation";

describe("g10-e1 enterprise blueprint", () => {
  it("one duty per role", () => {
    expect(new Set(B.DUTIES.map((d) => d.role)).size).toBe(5);
    const correct = Object.fromEntries(B.DUTIES.map((d) => [d.id, d.role]));
    expect(B.judgeDuties(correct).allCorrect).toBe(true);
    expect(B.judgeDuties({ ...correct, why: "pm" }).correctCount).toBe(4);
  });
  it("controls need every sound option", () => {
    const sound = Object.fromEntries(B.CONTROLS.map((c) => [c.id, c.options.find((o) => o.sound)?.id]));
    expect(B.CONTROLS).toHaveLength(7);
    expect(B.controlsVerdict(sound).allSound).toBe(true);
    expect(B.controlsVerdict({ ...sound, launch: "hype" }).allSound).toBe(false);
    expect(B.controlsVerdict({}).allSet).toBe(false);
    for (const c of B.CONTROLS) expect(c.options.filter((o) => o.sound)).toHaveLength(1);
  });
});

describe("g10-e2 j-curve", () => {
  const high: J.Levers = { training: 80, leadership: 80, safety: 80, enablement: 80 };
  const low: J.Levers = { training: 10, leadership: 10, safety: 10, enablement: 10 };
  it("always dips first", () => {
    for (const l of [high, low]) {
      expect(J.productivityAt(l, 0)).toBe(100);
      expect(J.summarise(l).trough).toBeLessThan(100);
    }
  });
  it("high support recovers above baseline; low support plateaus below", () => {
    expect(J.summarise(high).outcome).toBe("recovers");
    expect(J.summarise(high).breakEvenMonth).not.toBeNull();
    expect(J.summarise(low).outcome).toBe("plateau-below");
    expect(J.summarise(low).breakEvenMonth).toBeNull();
  });
  it("more support means a shallower dip and is deterministic", () => {
    expect(J.parameters(high).dip).toBeLessThan(J.parameters(low).dip);
    expect(J.curve(high)).toEqual(J.curve(high));
    expect(J.curve(high)).toHaveLength(73);
  });
  it("defaults (50s) recover", () => {
    expect(J.summarise({ training: 50, leadership: 50, safety: 50, enablement: 50 }).outcome).toBe("recovers");
  });
});

describe("g10-e3 adoption strategy", () => {
  const alloc = (technology: number, people: number, leadership: number, governance: number): A.Allocation => ({ technology, people, leadership, governance });
  it("adjust respects the budget and zero floor", () => {
    const z = alloc(0, 0, 0, 0);
    expect(A.adjust(z, "people", -1)).toBe(z);
    let a = z;
    for (let i = 0; i < 12; i++) a = A.adjust(a, "people", 1);
    expect(a.people).toBe(100);
  });
  it("evaluates each phase's priorities", () => {
    expect(A.evaluate("activation", alloc(40, 30, 20, 10)).pass).toBe(true);
    expect(A.evaluate("activation", alloc(10, 50, 30, 10)).pass).toBe(false);
    expect(A.evaluate("acceleration", alloc(20, 50, 20, 10)).pass).toBe(true);
    expect(A.evaluate("acceleration", alloc(40, 40, 10, 10)).issues.some((i) => i.startsWith("Technology too high"))).toBe(true);
    expect(A.evaluate("expansion", alloc(30, 30, 10, 30)).pass).toBe(true);
    expect(A.evaluate("expansion", alloc(30, 40, 20, 10)).pass).toBe(false);
    expect(A.evaluate("activation", alloc(30, 20, 20, 10)).issues[0]).toMatch(/full budget/);
  });
  it("leading indicators move before lagging ones", () => {
    const after1 = A.indicators(["activation"], {});
    expect(after1.leading.activeUsers).toBeGreaterThan(0);
    expect(after1.lagging.timeSaved).toBe(0);
    const all = A.indicators(["activation", "acceleration", "expansion"], {});
    expect(all.lagging.businessImpact).toBeGreaterThan(0);
  });
  it("judges champions vs trainers", () => {
    const correct = Object.fromEntries(A.ROLE_STATEMENTS.map((s) => [s.id, s.role]));
    expect(A.judgeRoles(correct).allCorrect).toBe(true);
    expect(A.judgeRoles({ ...correct, peer: "trainer" }).allCorrect).toBe(false);
  });
});

describe("g10-e4 transformation challenge", () => {
  const best = T.ROUNDS.map((r) => r.options[0]?.id ?? "");
  it("five rounds of three options", () => {
    expect(T.ROUNDS).toHaveLength(5);
    for (const r of T.ROUNDS) expect(r.options).toHaveLength(3);
  });
  it("the best path transforms Nova", () => {
    const d = T.play(best);
    expect(d).toEqual({ value: 70, trust: 90, adoption: 55, risk: 10 });
    expect(T.ending(d)).toBe("transformed");
  });
  it("shortcuts stall; mixed paths are promising", () => {
    expect(T.ending(T.play(["chatbot", "admin", "polite", "announce", "mandate"]))).toBe("stalled");
    expect(T.ending(T.play(["autocomplete", "scoped", "enforced", "verify", "stay"]))).toBe("promising");
    expect(T.ending(T.play(["modernise", "scoped", "polite", "verify", "coe"]))).toBe("promising");
  });
  it("clamps metrics and rejects invalid choices", () => {
    expect(T.apply({ value: 95, trust: 5, adoption: 0, risk: 0 }, { id: "x", label: "", consequence: "", effect: { value: 20, trust: -20, risk: -5 } })).toEqual({
      value: 100,
      trust: 0,
      adoption: 0,
      risk: 0,
    });
    expect(() => T.play(["nope"])).toThrow();
    expect(T.play([])).toEqual(T.START);
  });
});
