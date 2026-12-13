import { describe, expect, it } from "vitest";
import * as A from "@/sim/g04/agent";
import * as C from "@/sim/g04/cabinet";
import * as X from "@/sim/g04/context";
import * as M from "@/sim/g04/managed";

describe("g04-e1 agent loop", () => {
  const good = (o: A.ObjectiveId): A.AgentConfig => ({
    objective: o,
    tools: [...A.OBJECTIVES[o].needs],
    instructions: "clear",
    guards: [A.OBJECTIVES[o].risky.guard],
  });
  it("needs an objective to run", () => {
    expect(A.runAgent(A.EMPTY_CONFIG)).toBeNull();
  });
  it("every objective succeeds with the right tools, instructions and guardrail", () => {
    for (const o of Object.keys(A.OBJECTIVES) as A.ObjectiveId[]) {
      const r = A.runAgent(good(o))!;
      expect(r.outcome).toBe("success");
      expect(r.passed).toBe(true);
      expect(r.steps.some((s) => s.phase === "pause")).toBe(true);
    }
  });
  it("a missing tool gets the agent stuck", () => {
    const r = A.runAgent({ ...good("triage"), tools: ["tickets"] })!;
    expect(r.outcome).toBe("stuck");
    expect(r.missingTools).toEqual(["email"]);
  });
  it("no instructions loop until the step limit (or the runaway cap)", () => {
    const limited = A.runAgent({ ...good("reorder"), instructions: "none", guards: ["maxSteps"] })!;
    expect(limited.outcome).toBe("looping");
    expect(limited.steps).toHaveLength(11);
    const runaway = A.runAgent({ ...good("reorder"), instructions: "none", guards: [] })!;
    expect(runaway.steps).toHaveLength(A.RUNAWAY_LIMIT + 1);
  });
  it("vague instructions stop early", () => {
    expect(A.runAgent({ ...good("triage"), instructions: "vague" })!.outcome).toBe("incomplete");
  });
  it("a risky action without its guardrail is flagged", () => {
    expect(A.runAgent({ ...good("reorder"), guards: ["maxSteps"] })!.outcome).toBe("unsafe");
    expect(A.runAgent({ ...good("supplier"), guards: ["approveOrders"] })!.outcome).toBe("unsafe");
  });
  it("extra tools succeed but do not pass (least privilege)", () => {
    const r = A.runAgent({ ...good("reorder"), tools: ["inventory", "web"] })!;
    expect(r.outcome).toBe("success");
    expect(r.extraTools).toEqual(["web"]);
    expect(r.passed).toBe(false);
  });
  it("is deterministic", () => {
    expect(A.runAgent(good("supplier"))).toEqual(A.runAgent(good("supplier")));
  });
});

describe("g04-e2 tool cabinet", () => {
  it("search, fetch, bash and memory solve all five jobs in four slots", () => {
    const j = C.judgeCabinet(["search", "fetch", "bash", "memory"]);
    expect(j).toMatchObject({ solved: 5, passed: true });
    expect(j.unused).toEqual([]);
  });
  it("code execution instead of bash leaves the log job unsolved", () => {
    const j = C.judgeCabinet(["search", "fetch", "code", "memory"]);
    expect(j.solved).toBe(4);
    expect(j.passed).toBe(false);
  });
  it("flags tools that don't earn their slot", () => {
    expect(C.judgeCabinet(["orders", "bash", "code"]).unused).toEqual(["orders", "code"]);
  });
  it("never allows more than four tools", () => {
    let l: C.CabinetTool[] = [];
    for (const t of C.CABINET_ORDER) l = C.toggleTool(l, t);
    expect(l).toHaveLength(C.SLOTS);
    expect(C.toggleTool(l, l[0]!)).toHaveLength(C.SLOTS - 1);
  });
  it("no four-tool loadout without Bash solves everything", () => {
    const tools = C.CABINET_ORDER.filter((t) => t !== "bash");
    const combos: C.CabinetTool[][] = [];
    const pick = (start: number, acc: C.CabinetTool[]) => {
      if (acc.length === 4) return void combos.push(acc);
      for (let i = start; i < tools.length; i++) pick(i + 1, [...acc, tools[i]!]);
    };
    pick(0, []);
    expect(combos.some((c) => C.judgeCabinet(c).passed)).toBe(false);
  });
});

describe("g04-e3 context laboratory", () => {
  const S = X.START_SETTINGS;
  it("scores are clamped to 0–100", () => {
    for (const m of Object.values(X.MISSIONS)) {
      const sc = X.scoreMission(m, { thinking: "high", retrieval: true, caching: true, compaction: true, memory: true });
      for (const v of Object.values(sc)) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(100);
      }
    }
  });
  it("the hard question needs retrieval plus thinking", () => {
    const m = X.MISSIONS.manual;
    expect(X.missionPasses(m, S)).toBe(false);
    expect(X.missionPasses(m, { ...S, thinking: "high" })).toBe(false);
    expect(X.missionPasses(m, { ...S, retrieval: true })).toBe(false);
    expect(X.missionPasses(m, { ...S, retrieval: true, thinking: "medium" })).toBe(true);
    expect(X.scoreMission(m, { ...S, retrieval: true, thinking: "high" })).toEqual({ quality: 93, resources: 60, time: 70 });
  });
  it("the repeated question needs caching and no heavy thinking", () => {
    const m = X.MISSIONS.faq;
    expect(X.missionPasses(m, { ...S, caching: true })).toBe(true);
    expect(X.missionPasses(m, { ...S, caching: true, thinking: "high" })).toBe(false);
    expect(X.missionPasses(m, S)).toBe(false);
  });
  it("one setting does not solve both missions", () => {
    const hard = { ...S, retrieval: true, thinking: "medium" as const };
    expect(X.missionPasses(X.MISSIONS.faq, hard)).toBe(false);
  });
});

describe("g04-e4 managed agent station", () => {
  it("the stream pauses at the permission request until answered", () => {
    expect(M.streamFor(M.PERMISSION_INDEX, null).at(-1)!.kind).toBe("permission");
    expect(M.streamFor(M.PERMISSION_INDEX + 3, null)).toHaveLength(M.PERMISSION_INDEX);
    expect(M.streamFor(M.STREAM_LENGTH, "approve").at(-1)!.kind).toBe("done");
    expect(M.streamFor(M.STREAM_LENGTH, "deny").at(-1)!.text).toContain("await human review");
  });
  it("includes an automatic retry and an evaluation by a second agent", () => {
    const kinds = M.streamFor(M.STREAM_LENGTH, "approve").map((e) => e.kind);
    expect(kinds).toContain("retry");
    expect(kinds).toContain("evaluation");
  });
  it("completion needs all parts, a handled request, the full run and the relations", () => {
    const right = Object.fromEntries(M.RELATIONS.map((r) => [r.id, r.answer]));
    expect(M.relationsMatched(right)).toBe(true);
    expect(M.isStationComplete(M.COMPONENT_ORDER, M.STREAM_LENGTH, "deny", true)).toBe(true);
    expect(M.isStationComplete(["agent", "session"], M.STREAM_LENGTH, "deny", true)).toBe(false);
    expect(M.isStationComplete(M.COMPONENT_ORDER, M.STREAM_LENGTH, null, true)).toBe(false);
    expect(M.isStationComplete(M.COMPONENT_ORDER, M.PERMISSION_INDEX, "approve", true)).toBe(false);
    expect(M.isStationComplete(M.COMPONENT_ORDER, M.STREAM_LENGTH, "approve", false)).toBe(false);
  });
});
