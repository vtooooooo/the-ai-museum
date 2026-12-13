/**
 * g03-e4 The Resource Control Panel — illustrative usage units, not prices.
 * units = requests × (effectiveInput + output × OUTPUT_WEIGHT) × TIER_WEIGHT / 1,000,000
 */
import type { Engine } from "./engines";

export const TARGET_TICKETS = 50_000;
export const DAILY_BUDGET = 600;
export const OUTPUT_WEIGHT = 5;
export const CACHED_PREFIX = 2000;
export const CACHE_READ_WEIGHT = 0.1;
export const SCALE = 1_000_000;

/** Illustrative relative weights, ordered as the course describes (Haiku cheapest … Fable most expensive). */
export const TIER_WEIGHT: Record<Engine, number> = { haiku: 1, sonnet: 3, opus: 5, fable: 8 };

export interface PanelState {
  requests: number;
  inputTokens: number;
  outputTokens: number;
  engine: Engine;
  caching: boolean;
  usageLimit: boolean;
}

export const START_PANEL: PanelState = { requests: 50_000, inputTokens: 3000, outputTokens: 500, engine: "sonnet", caching: false, usageLimit: false };

export function effectiveInput(s: PanelState): number {
  if (!s.caching) return s.inputTokens;
  const cached = Math.min(CACHED_PREFIX, s.inputTokens);
  return s.inputTokens - cached + cached * CACHE_READ_WEIGHT;
}

export function unitsPerRequest(s: PanelState): number {
  return ((effectiveInput(s) + s.outputTokens * OUTPUT_WEIGHT) * TIER_WEIGHT[s.engine]) / SCALE;
}

export function simulatePanel(s: PanelState) {
  const per = unitsPerRequest(s);
  const demand = per * s.requests;
  let processed = s.requests;
  let used = demand;
  let throttled = 0;
  if (s.usageLimit && demand > DAILY_BUDGET) {
    processed = Math.floor(DAILY_BUDGET / per);
    used = processed * per;
    throttled = s.requests - processed;
  }
  const units = Math.round(used * 10) / 10;
  const withinBudget = units <= DAILY_BUDGET + 1e-9;
  const allTickets = processed >= TARGET_TICKETS;
  return { per, units, processed, throttled, withinBudget, allTickets, passed: allTickets && withinBudget };
}

export type DevTool = "api" | "sdk" | "cli" | "console";

export const DEV_TOOLS: Record<DevTool, string> = {
  api: "REST API",
  sdk: "SDK",
  cli: "Command-line tool",
  console: "Console",
};

export const PURPOSES: Array<{ id: string; text: string; answer: DevTool }> = [
  { id: "p1", text: "Nova's ticket system sends requests directly over HTTP.", answer: "api" },
  { id: "p2", text: "Alex's Python service calls the platform through a library in its own language.", answer: "sdk" },
  { id: "p3", text: "Alex runs a quick batch test from the terminal.", answer: "cli" },
  { id: "p4", text: "Sarah manages API keys, monitors usage and tests prompts.", answer: "console" },
];

export function toolsMatched(answers: Readonly<Record<string, DevTool | undefined>>): boolean {
  return PURPOSES.every((p) => answers[p.id] === p.answer);
}
