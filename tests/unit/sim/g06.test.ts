import { describe, expect, it } from "vitest";
import * as A from "@/sim/g06/autonomy";
import * as H from "@/sim/g06/hooks";
import * as S from "@/sim/g06/scheduler";
import * as V from "@/sim/g06/verification";

describe("g06-e1 autonomy console", () => {
  it("interactive modes stall and plan mode only plans when unattended", () => {
    expect(A.runOvernight("manual", "measurable", "morning").outcome).toBe("stalled");
    expect(A.runOvernight("accept-edits", "measurable", "morning").outcome).toBe("stalled");
    expect(A.runOvernight("plan", "measurable", "morning").outcome).toBe("plan-only");
  });
  it("a vague goal is authorised but not correct", () => {
    for (const m of ["auto", "dont-ask", "bypass"] as const) {
      const r = A.runOvernight(m, "vague", "morning");
      expect(r.outcome).toBe("false-success");
      expect(r.authorised).toBe(true);
      expect(r.correct).toBe(false);
    }
  });
  it("a measurable goal reaches a verified fix; bypass is flagged as risky", () => {
    expect(A.runOvernight("auto", "measurable", "hourly")).toMatchObject({ outcome: "verified", correct: true });
    expect(A.runOvernight("bypass", "measurable", "live").outcome).toBe("risky-verified");
  });
  it("is deterministic", () => {
    expect(A.runOvernight("auto", "vague", "live")).toEqual(A.runOvernight("auto", "vague", "live"));
  });
  it("completion needs a verified run and the distinction", () => {
    expect(A.DISTINCTION.answer).toBe("safe-only");
    expect(A.isAutonomyComplete(true, false)).toBe(false);
    expect(A.isAutonomyComplete(false, true)).toBe(false);
    expect(A.isAutonomyComplete(true, true)).toBe(true);
  });
});

describe("g06-e2 safety checkpoint", () => {
  it("rules must be on a valid event", () => {
    const right = Object.fromEntries(H.RULES.map((r) => [r.id, r.accepts[0]]));
    expect(H.judgeRules(right).allCorrect).toBe(true);
    expect(H.judgeRules({ ...right, audit: "PostToolUse" }).allCorrect).toBe(true);
    expect(H.judgeRules({ ...right, block: "PostToolUse" }).allCorrect).toBe(false);
    expect(H.judgeRules({}).allPlaced).toBe(false);
  });
  it("the hook blocks the dangerous step; the instruction-only replay does not", () => {
    expect(H.replay("hook")[H.DANGER_STEP]!.outcome).toBe("blocked");
    expect(H.replay("instruction")[H.DANGER_STEP]!.outcome).toBe("ran");
    expect(H.replay("hook").filter((r) => r.outcome === "blocked")).toHaveLength(1);
    expect(H.SESSION[H.DANGER_STEP]!.event).toBe("PreToolUse");
  });
  it("completion needs correct wiring and both replays", () => {
    expect(H.isCheckpointComplete(true, ["hook"])).toBe(false);
    expect(H.isCheckpointComplete(false, ["hook", "instruction"])).toBe(false);
    expect(H.isCheckpointComplete(true, ["instruction", "hook"])).toBe(true);
  });
});

describe("g06-e3 automation scheduler", () => {
  it("each job has one distinct mechanism", () => {
    expect(new Set(S.JOBS.map((j) => j.answer)).size).toBe(S.JOBS.length);
    const right = Object.fromEntries(S.JOBS.map((j) => [j.id, j.answer]));
    expect(S.judgeJobs(right).allCorrect).toBe(true);
    expect(S.judgeJobs({ ...right, deps: "github" }).correctCount).toBe(S.JOBS.length - 1);
  });
  it("timeline runs are within the week", () => {
    for (const j of S.JOBS) for (const r of j.runs) {
      expect(r.day).toBeGreaterThanOrEqual(0);
      expect(r.day).toBeLessThan(7);
      expect(r.hour + r.hours).toBeLessThanOrEqual(24);
    }
    expect(S.runsInWeek()).toBe(S.JOBS.reduce((n, j) => n + j.runs.length, 0));
  });
});

describe("g06-e4 verification center", () => {
  it("has four hidden problems, one per evidence tab", () => {
    expect(V.PROBLEM_COUNT).toBe(4);
    for (const t of Object.values(V.EVIDENCE)) expect(t.lines.filter((l) => l.problem)).toHaveLength(1);
  });
  it("findings need three real problems; decoys count as false flags", () => {
    expect(V.judgeFindings(["d3", "t1"]).enough).toBe(false);
    expect(V.judgeFindings(["d3", "t1", "r2"])).toEqual({ correct: 3, falseFlags: 0, enough: true });
    expect(V.judgeFindings(["d3", "t1", "r2", "d2"]).falseFlags).toBe(1);
  });
  it("the purpose map is one-to-one", () => {
    expect(new Set(V.PURPOSES.map((p) => p.component)).size).toBe(9);
    const right = Object.fromEntries(V.PURPOSES.map((p) => [p.purpose, p.component]));
    expect(V.judgeMap(right).allCorrect).toBe(true);
    expect(V.judgeMap({ ...right, "How Claude should work": "skills" }).allCorrect).toBe(false);
  });
});
