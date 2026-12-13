import { describe, expect, it } from "vitest";
import * as Q from "@/sim/g03/request";
import * as E from "@/sim/g03/engines";
import * as P from "@/sim/g03/platform";
import * as R from "@/sim/g03/resources";

describe("g03-e1 request lifecycle", () => {
  const good: Q.RequestSlots = { model: "sonnet", system: "none", message: "summarise", maxTokens: 400 };
  it("rejects requests without a model or messages", () => {
    expect(Q.sendRequest({ ...good, model: null })).toMatchObject({ ok: false, status: 400 });
    expect(Q.sendRequest({ ...good, message: "none" })).toMatchObject({ ok: false, status: 400 });
    expect(Q.sendRequest(Q.EMPTY_REQUEST).ok).toBe(false);
  });
  it("a complete request ends its turn and reports usage", () => {
    const r = Q.sendRequest(good);
    if (!r.ok) throw new Error("expected success");
    expect(r.stopReason).toBe("end_turn");
    expect(r.usage).toEqual({ input_tokens: Q.inputTokens(good), output_tokens: Q.naturalOutputTokens(good) });
  });
  it("a tiny max_tokens truncates and reports max_tokens", () => {
    const r = Q.sendRequest({ ...good, maxTokens: 20 });
    if (!r.ok) throw new Error("expected 200");
    expect(r.stopReason).toBe("max_tokens");
    expect(r.usage.output_tokens).toBe(20);
    expect(r.text.length).toBeLessThan((Q.sendRequest(good) as { text: string }).text.length);
  });
  it("the system prompt adds input tokens and changes the answer's shape", () => {
    const s = { ...good, system: "maintenance" as const };
    expect(Q.inputTokens(s)).toBeGreaterThan(Q.inputTokens(good));
    expect((Q.sendRequest(s) as { text: string }).text).toMatch(/^Asset:/);
    expect(Q.buildRequest(s)).toHaveProperty("system");
    expect(Q.buildRequest(good)).not.toHaveProperty("system");
  });
  it("completion needs a success and a failure or truncation", () => {
    expect(Q.isRequestComplete(["success"])).toBe(false);
    expect(Q.isRequestComplete(["error", "truncated"])).toBe(false);
    expect(Q.isRequestComplete(["truncated", "success"])).toBe(true);
    expect(Q.classify(Q.sendRequest({ ...good, model: null }))).toBe("error");
  });
});

describe("g03-e2 engine matching", () => {
  it("orders families Haiku < Sonnet < Opus < Fable", () => {
    expect(E.ENGINE_ORDER.map((e) => E.ENGINES[e].tier)).toEqual([1, 2, 3, 4]);
    expect(E.RELATIVE_WEIGHT.fable).toBeGreaterThan(E.RELATIVE_WEIGHT.opus);
  });
  it("classifies under, fit and over", () => {
    expect(E.fitOf("haiku", "opus")).toBe("under");
    expect(E.fitOf("opus", "opus")).toBe("fit");
    expect(E.fitOf("fable", "haiku")).toBe("over");
  });
  it("passes with no under-provisioning; over-provisioning costs more", () => {
    const ideal = Object.fromEntries(E.JOBS.map((j) => [j.id, j.need]));
    expect(E.judgeEngines(ideal)).toMatchObject({ passed: true, fits: 5 });
    const allFable = Object.fromEntries(E.JOBS.map((j) => [j.id, "fable" as const]));
    expect(E.judgeEngines(allFable)).toMatchObject({ passed: true, over: 4 });
    expect(E.relativeSpend(allFable)).toBeGreaterThan(E.relativeSpend(ideal));
    expect(E.relativeSpend(ideal)).toBe(E.idealSpend());
    const allHaiku = Object.fromEntries(E.JOBS.map((j) => [j.id, "haiku" as const]));
    expect(E.judgeEngines(allHaiku)).toMatchObject({ passed: false, under: 3 });
    expect(E.judgeEngines({}).allAssigned).toBe(false);
  });
});

describe("g03-e3 platform layers", () => {
  const correct = Object.fromEntries(P.COMPONENTS.map((c) => [c.id, c.layer]));
  it("has twelve components: 5 primitives, 4 infrastructure, 3 controls", () => {
    expect(P.COMPONENTS).toHaveLength(12);
    expect(P.layerStatus(correct, "primitives").needed).toBe(5);
    expect(P.layerStatus(correct, "infrastructure").needed).toBe(4);
    expect(P.layerStatus(correct, "controls").needed).toBe(3);
  });
  it("moments depend on their layer and the layers beneath", () => {
    const onlyPrimitives = Object.fromEntries(P.COMPONENTS.filter((c) => c.layer === "primitives").map((c) => [c.id, c.layer]));
    expect(P.momentPasses(onlyPrimitives, "primitives")).toBe(true);
    expect(P.momentPasses(onlyPrimitives, "infrastructure")).toBe(false);
    const misplaced = { ...correct, dashboards: "primitives" as const };
    expect(P.momentPasses(misplaced, "primitives")).toBe(false);
    expect(P.momentPasses(correct, "controls")).toBe(true);
  });
  it("completion needs correct placement and all three moments", () => {
    expect(P.isPlatformComplete(correct, ["primitives", "infrastructure"])).toBe(false);
    expect(P.isPlatformComplete(correct, ["primitives", "infrastructure", "controls"])).toBe(true);
    expect(P.isPlatformComplete({ ...correct, mcp: "controls" }, ["primitives", "infrastructure", "controls"])).toBe(false);
  });
});

describe("g03-e4 resource control panel", () => {
  it("the starting panel is over budget", () => {
    const s = R.simulatePanel(R.START_PANEL);
    expect(s.units).toBe(825);
    expect(s.passed).toBe(false);
  });
  it("several independent routes reach the budget", () => {
    expect(R.simulatePanel({ ...R.START_PANEL, engine: "haiku" })).toMatchObject({ units: 275, passed: true });
    expect(R.simulatePanel({ ...R.START_PANEL, caching: true })).toMatchObject({ units: 555, passed: true });
    expect(R.simulatePanel({ ...R.START_PANEL, outputTokens: 200 })).toMatchObject({ units: 600, passed: true });
  });
  it("a usage limit caps spend by throttling, without processing every ticket", () => {
    const s = R.simulatePanel({ ...R.START_PANEL, usageLimit: true });
    expect(s.withinBudget).toBe(true);
    expect(s.throttled).toBeGreaterThan(0);
    expect(s.processed).toBeLessThan(R.TARGET_TICKETS);
    expect(s.passed).toBe(false);
  });
  it("processing fewer tickets is not the job", () => {
    expect(R.simulatePanel({ ...R.START_PANEL, requests: 30_000 })).toMatchObject({ withinBudget: true, allTickets: false, passed: false });
  });
  it("more capable engines weigh more", () => {
    const opus = R.simulatePanel({ ...R.START_PANEL, engine: "opus" }).units;
    const fable = R.simulatePanel({ ...R.START_PANEL, engine: "fable" }).units;
    expect(fable).toBeGreaterThan(opus);
  });
  it("matches the four developer tools", () => {
    const right = Object.fromEntries(R.PURPOSES.map((p) => [p.id, p.answer]));
    expect(R.toolsMatched(right)).toBe(true);
    expect(R.toolsMatched({ ...right, p1: "console" })).toBe(false);
    expect(new Set(R.PURPOSES.map((p) => p.answer)).size).toBe(4);
  });
});
