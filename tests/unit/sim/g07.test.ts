import { describe, expect, it } from "vitest";
import * as C from "@/sim/g07/connector";
import * as S from "@/sim/g07/signal";
import * as D from "@/sim/g07/doors";
import * as I from "@/sim/g07/inspector";

describe("g07-e1 universal connector", () => {
  it("bespoke grows as apps × systems, MCP as apps + systems", () => {
    expect(C.BESPOKE_TOTAL).toBe(12);
    expect(C.MCP_TOTAL).toBe(7);
  });
  it("connections are idempotent and reachability follows the wiring", () => {
    let n = C.connectBespoke(C.EMPTY_NETWORK, "assistant", "inventory");
    n = C.connectBespoke(n, "assistant", "inventory");
    expect(n.bespoke).toHaveLength(1);
    expect(C.canReach(n, "bespoke", "assistant", "inventory")).toBe(true);
    expect(C.canReach(n, "bespoke", "mobile", "inventory")).toBe(false);
    n = C.addServer(C.addClient(n, "mobile"), "inventory");
    expect(C.canReach(n, "mcp", "mobile", "inventory")).toBe(true);
    expect(C.canReach(n, "mcp", "mobile", "docs")).toBe(false);
  });
  it("an API change breaks every bespoke integration to that system but one MCP server", () => {
    let n = C.connectAllBespoke(C.EMPTY_NETWORK);
    for (const a of C.APPS) n = C.addClient(n, a.id);
    for (const s of C.SYSTEMS) n = C.addServer(n, s.id);
    expect(C.fixesAfterChange("bespoke", "inventory", n)).toBe(3);
    expect(C.fixesAfterChange("mcp", "inventory", n)).toBe(1);
    expect(C.isConnectorComplete(n)).toBe(true);
    expect(C.isConnectorComplete(C.connectAllBespoke(C.EMPTY_NETWORK))).toBe(false);
  });
});

describe("g07-e2 follow the signal", () => {
  it("discovery comes before the tool call", () => {
    const ids = S.STEPS.map((s) => s.id);
    expect(ids.indexOf("list")).toBeLessThan(ids.indexOf("call"));
    expect(ids.indexOf("init")).toBe(0);
    expect(S.STEPS.filter((s) => s.choice)).toHaveLength(1);
  });
  it("only check_stock answers a read-only question", () => {
    expect(S.judgeTool("check_stock").ok).toBe(true);
    expect(S.judgeTool("reserve_part").ok).toBe(false);
    expect(S.canSend(S.CHOICE_STEP, "reserve_part")).toBe(false);
    expect(S.canSend(S.CHOICE_STEP, null)).toBe(false);
    expect(S.canSend(S.CHOICE_STEP, "check_stock")).toBe(true);
    expect(S.canSend(S.STEPS.length, "check_stock")).toBe(false);
  });
  it("the model never talks to the system directly", () => {
    expect(S.STEPS.some((s) => (s.from === "host" && s.to === "system") || (s.from === "client" && s.to === "system"))).toBe(false);
  });
  it("completion needs the whole round trip and both transports", () => {
    expect(S.isSignalComplete(S.STEPS.length, ["stdio"])).toBe(false);
    expect(S.isSignalComplete(S.STEPS.length - 1, ["stdio", "http"])).toBe(false);
    expect(S.isSignalComplete(S.STEPS.length, ["stdio", "http"])).toBe(true);
  });
});

describe("g07-e3 three doors", () => {
  it("every door gets at least two scenarios", () => {
    for (const d of Object.keys(D.DOORS)) expect(D.SCENARIOS.filter((s) => s.door === d).length).toBeGreaterThanOrEqual(2);
  });
  it("judges placements", () => {
    const right = Object.fromEntries(D.SCENARIOS.map((s) => [s.id, s.door]));
    expect(D.judgeDoors(right).allCorrect).toBe(true);
    expect(D.judgeDoors({ ...right, stock: "resources" }).correctCount).toBe(D.SCENARIOS.length - 1);
    expect(D.judgeDoors({}).allPlaced).toBe(false);
  });
});

describe("g07-e4 connection inspector", () => {
  it("validation runs before permission checks", () => {
    expect(I.callTool("check_stock", I.SKU_ARGS.number, false).outcome).toBe("validation-error");
    expect(I.callTool("reserve_part", I.SKU_ARGS.number, false).outcome).toBe("validation-error");
  });
  it("write tools need permission; read tools don't", () => {
    expect(I.callTool("check_stock", I.SKU_ARGS.string, false).outcome).toBe("ok");
    expect(I.callTool("reserve_part", I.SKU_ARGS.string, false).outcome).toBe("permission-denied");
    expect(I.callTool("reserve_part", I.SKU_ARGS.string, true).outcome).toBe("ok");
  });
  it("resources can be missing; prompts are filled with arguments", () => {
    expect(I.readResource("docs://handbook/line-3").outcome).toBe("ok");
    expect(I.readResource("docs://handbook/line-9").outcome).toBe("not-found");
    expect(I.getPrompt("Line 3").response).toContain("Line 3");
  });
  it("completion requires all four outcomes", () => {
    expect(I.isInspectorComplete(["ok", "validation-error", "not-found"])).toBe(false);
    expect(I.isInspectorComplete([...I.REQUIRED])).toBe(true);
  });
});
