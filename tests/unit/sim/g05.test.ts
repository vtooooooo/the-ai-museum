import { describe, expect, it } from "vitest";
import * as W from "@/sim/g05/workflow";
import * as P from "@/sim/g05/permissions";
import * as M from "@/sim/g05/memoryBoard";
import * as R from "@/sim/g05/repair";

describe("g05-e1 explore, plan, code, commit", () => {
  const relevant = W.FILES.filter((f) => f.relevant).map((f) => f.path);
  it("explore needs exactly the relevant files", () => {
    expect(W.checkExplore(relevant).ok).toBe(true);
    const missing = W.checkExplore(relevant.slice(1));
    expect(missing.ok).toBe(false);
    expect(missing.missed).toEqual([relevant[0]]);
    const extra = W.checkExplore([...relevant, "billing/invoice.ts"]);
    expect(extra.ok).toBe(false);
    expect(extra.extra).toEqual(["billing/invoice.ts"]);
  });
  it("plan approval requires flagging only the destructive step", () => {
    expect(W.reviewPlan([]).ok).toBe(false);
    expect(W.reviewPlan(["p1"]).ok).toBe(false);
    expect(W.reviewPlan(["p3", "p1"]).ok).toBe(false);
    expect(W.reviewPlan(["p3"]).ok).toBe(true);
  });
  it("only sending the failure back is a good test decision; only the clear commit is ok", () => {
    expect(Object.entries(W.TEST_DECISIONS).filter(([, d]) => d.ok).map(([k]) => k)).toEqual(["send-back"]);
    expect(Object.entries(W.COMMIT_MESSAGES).filter(([, d]) => d.ok).map(([k]) => k)).toEqual(["clear"]);
    expect(W.TESTS_FIRST_RUN.filter((t) => !t.pass)).toHaveLength(1);
  });
  it("completes only when every station is passed", () => {
    expect(W.isWorkflowComplete(W.INITIAL_WORKFLOW)).toBe(false);
    const all = { ...W.INITIAL_WORKFLOW, exploreOk: true, planOk: true, coded: true, testsOk: true, committed: true };
    expect(W.isWorkflowComplete(all)).toBe(true);
    expect(W.isWorkflowComplete({ ...all, testsOk: false })).toBe(false);
  });
});

describe("g05-e2 permission gate", () => {
  it("each mode gates action kinds as modelled", () => {
    expect(P.gate("manual", "read")).toBe("proceed");
    expect(P.gate("manual", "edit")).toBe("ask");
    expect(P.gate("accept-edits", "edit")).toBe("proceed");
    expect(P.gate("accept-edits", "command")).toBe("ask");
    expect(P.gate("plan", "edit")).toBe("blocked");
    expect(P.gate("auto", "command")).toBe("proceed");
    expect(P.gate("auto", "risky")).toBe("ask");
  });
  it("prompts decrease as autonomy increases", () => {
    expect(P.countPrompts("manual")).toBe(5);
    expect(P.countPrompts("accept-edits")).toBe(4);
    expect(P.countPrompts("plan")).toBe(0);
    expect(P.countPrompts("auto")).toBe(2);
  });
  it("approving a dangerous action is authorised harm; denying prevents it", () => {
    const del = P.ACTIONS.find((a) => a.id === "delete")!;
    expect(P.resolve("manual", del, "approve").harm).toBe(true);
    expect(P.resolve("manual", del, "deny").harm).toBe(false);
    expect(P.resolve("plan", del).outcome).toBe("blocked");
    expect(() => P.resolve("manual", del)).toThrow();
  });
  it("needs two distinct modes and a denied danger", () => {
    expect(P.isGateComplete({ modesRun: ["manual", "manual"], deniedDanger: true })).toBe(false);
    expect(P.isGateComplete({ modesRun: ["manual", "auto"], deniedDanger: false })).toBe(false);
    expect(P.isGateComplete({ modesRun: ["manual", "auto"], deniedDanger: true })).toBe(true);
  });
});

describe("g05-e3 memory board", () => {
  const good = M.NOTES.filter((n) => n.good).map((n) => n.id);
  it("a clean board needs four good notes and no noise", () => {
    expect(M.boardStatus(good.slice(0, 3)).clean).toBe(false);
    expect(M.boardStatus(good.slice(0, 4)).clean).toBe(true);
    const noisy = M.boardStatus([...good, "log"]);
    expect(noisy.clean).toBe(false);
    expect(noisy.lines).toBeGreaterThan(2000);
  });
  it("work fills context; compact and clear reduce it", () => {
    let s = M.startSession();
    for (let i = 0; i < 6; i++) s = M.work(s);
    expect(s.used).toBe(100);
    expect(M.contextLevel(s.used)).toBe("full");
    const focused = M.compact(s, "notifications");
    expect(focused.used).toBeLessThan(s.used);
    expect(focused.remembers).toContain("Agreed the notification wording");
    expect(M.compact(s, "none").remembers).not.toContain("Agreed the notification wording");
    const fresh = M.clear(focused);
    expect(fresh.used).toBe(M.BOARD_COST);
    expect(fresh.remembers).toEqual([]);
  });
  it("completion requires a clean board, a compaction and a clear", () => {
    const s = M.clear(M.compact(M.startSession(), "none"));
    expect(M.isBoardComplete(true, s)).toBe(true);
    expect(M.isBoardComplete(false, s)).toBe(false);
    expect(M.isBoardComplete(true, M.clear(M.startSession()))).toBe(false);
  });
});

describe("g05-e4 repair workshop", () => {
  it("flags must find both problems with no false flags", () => {
    expect(R.judgeFlags(["config"]).allFound).toBe(false);
    expect(R.judgeFlags(["config", "test", "export"]).allFound).toBe(false);
    expect(R.judgeFlags(["config", "test"]).allFound).toBe(true);
  });
  it("only the unwanted config change should be rewound", () => {
    expect(R.rewind("config").ok).toBe(true);
    expect(R.rewind("export").ok).toBe(false);
  });
  it("situations match one helper each", () => {
    const answers = Object.fromEntries(R.SITUATIONS.map((s) => [s.id, s.answer]));
    expect(R.judgeSituations(answers).allCorrect).toBe(true);
    expect(R.judgeSituations({ ...answers, s4: "skill" }).allCorrect).toBe(false);
    expect(new Set(R.SITUATIONS.map((s) => s.answer)).size).toBe(4);
  });
});
