import { describe, expect, it } from "vitest";
import { checkMatch, checkOrder, checkPickMany, checkSort, link, moveItem, outcomeOf, spotState, verdictOutcome } from "@/sim/activities";
import type { MatchActivity, OrderActivity, PickManyActivity, SortActivity, SpotActivity } from "@/content/types";

describe("activity rules", () => {
  it("outcomes", () => {
    expect(outcomeOf(3, 3)).toBe("all");
    expect(outcomeOf(1, 3)).toBe("some");
    expect(outcomeOf(0, 3)).toBe("none");
    expect(outcomeOf(0, 0)).toBe("none");
    expect(verdictOutcome("best")).toBe("all");
    expect(verdictOutcome("ok")).toBe("some");
    expect(verdictOutcome("no")).toBe("none");
  });

  it("pick many counts both picks and correct non-picks", () => {
    const a: PickManyActivity = { kind: "pickMany", items: [{ id: "a", label: "A", correct: true }, { id: "b", label: "B", correct: false }, { id: "c", label: "C", correct: true }] };
    expect(checkPickMany(a, new Set(["a", "c"])).outcome).toBe("all");
    const r = checkPickMany(a, new Set(["a", "b"]));
    expect(r.right).toBe(1);
    expect(r.marks.map((m) => m.right)).toEqual([true, false, false]);
  });

  it("order: move and check", () => {
    const a: OrderActivity = { kind: "order", steps: [{ id: "1", label: "1" }, { id: "2", label: "2" }, { id: "3", label: "3" }], start: ["3", "1", "2"] };
    expect(checkOrder(a, a.start).right).toBe(0);
    const fixed = moveItem(a.start, 0, 2);
    expect(fixed).toEqual(["1", "2", "3"]);
    expect(checkOrder(a, fixed).outcome).toBe("all");
    expect(moveItem(a.start, 0, -1)).toEqual(a.start);
  });

  it("sort: complete only when every item is placed", () => {
    const a: SortActivity = { kind: "sort", groups: [{ id: "x", label: "X" }, { id: "y", label: "Y" }], items: [{ id: "i", label: "I", group: "x" }, { id: "j", label: "J", group: "y" }] };
    expect(checkSort(a, { i: "x" }).complete).toBe(false);
    const r = checkSort(a, { i: "x", j: "x" });
    expect(r.complete).toBe(true);
    expect(r.outcome).toBe("some");
  });

  it("match: links are one-to-one", () => {
    const a: MatchActivity = { kind: "match", pairs: [{ id: "p", left: "L1", right: "R1" }, { id: "q", left: "L2", right: "R2" }], right: ["q", "p"] };
    let l = link({}, "p", "q");
    l = link(l, "q", "q"); // takes "q" from p
    expect(l).toEqual({ q: "q" });
    l = link(l, "p", "p");
    expect(checkMatch(a, l)).toMatchObject({ complete: true, outcome: "all" });
  });

  it("spot: found, or revealed after two misses", () => {
    const a: SpotActivity = { kind: "spot", parts: [{ id: "a", text: "a" }, { id: "b", text: "b", mistake: true }, { id: "c", text: "c" }] };
    expect(spotState(a, ["b"])).toMatchObject({ done: true, outcome: "all" });
    expect(spotState(a, ["a", "b"])).toMatchObject({ done: true, outcome: "some" });
    expect(spotState(a, ["a"]).done).toBe(false);
    expect(spotState(a, ["a", "c"])).toMatchObject({ done: true, outcome: "none" });
  });
});
