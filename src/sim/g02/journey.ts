/** g02-e4 The Builder's Journey — stages, leads, two loops, three foundations. */

export type StageId = "empathy" | "design" | "architecture" | "implementation" | "judgment" | "shipping";
export type Lead = "human" | "ai";

export const STAGES: Record<StageId, { name: string; purpose: string; lead: Lead }> = {
  empathy: { name: "Empathy", purpose: "Understand what users need", lead: "human" },
  design: { name: "Design", purpose: "Decide what to build and why", lead: "human" },
  architecture: { name: "Architecture", purpose: "Decide how the solution is structured", lead: "human" },
  implementation: { name: "Implementation", purpose: "Write and run the code", lead: "ai" },
  judgment: { name: "Judgment", purpose: "Evaluate functionality and quality", lead: "human" },
  shipping: { name: "Shipping", purpose: "Communicate, collect feedback, iterate", lead: "human" },
};

export const CORRECT_ORDER: StageId[] = ["empathy", "design", "architecture", "implementation", "judgment", "shipping"];

/** Deterministic starting shuffle. */
export const START_ORDER: StageId[] = ["implementation", "shipping", "empathy", "judgment", "architecture", "design"];

export function move(order: readonly StageId[], index: number, delta: -1 | 1): StageId[] {
  const next = [...order];
  const j = index + delta;
  if (index < 0 || index >= next.length || j < 0 || j >= next.length) return next;
  [next[index], next[j]] = [next[j]!, next[index]!];
  return next;
}

export function moveTo(order: readonly StageId[], from: number, to: number): StageId[] {
  const next = [...order];
  if (from < 0 || from >= next.length || to < 0 || to >= next.length) return next;
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}

export function orderCorrectCount(order: readonly StageId[]): number {
  return order.filter((s, i) => CORRECT_ORDER[i] === s).length;
}

export function leadsCorrect(leads: Readonly<Partial<Record<StageId, Lead>>>): boolean {
  return CORRECT_ORDER.every((s) => leads[s] === STAGES[s].lead);
}

export type LoopId = "inner" | "outer";

export const LOOPS: Record<LoopId, { name: string; parts: [string, string]; steps: string[] }> = {
  inner: {
    name: "Inner loop",
    parts: ["Description", "Discernment"],
    steps: [
      "Description — Alex tells Atlas exactly what the dashboard should show and for whom.",
      "Discernment — Alex checks the result: the downtime chart is there, but the filter is missing.",
      "Description again — Alex refines the request. The loop turns until the output is right.",
    ],
  },
  outer: {
    name: "Outer loop",
    parts: ["Delegation", "Diligence"],
    steps: [
      "Delegation — Maya decides Atlas builds the dashboard; she keeps the decision about what it measures.",
      "Diligence — before launch, Maya owns the result: she checks the numbers against last month's log.",
      "Delegation again — with trust earned, she hands Atlas the next, larger piece of work.",
    ],
  },
};

export type Foundation = "algorithms" | "data" | "compute";

export const FOUNDATIONS: Record<Foundation, { name: string; role: string; without: string }> = {
  algorithms: { name: "Algorithms", role: "How the model learns patterns", without: "Without algorithms, the data is just a pile of text — nothing learns from it." },
  data: { name: "Data", role: "What the model learns from", without: "Without data there is nothing to learn: no language, no knowledge, no patterns." },
  compute: { name: "Compute", role: "Processing power to train and run", without: "Without compute, the model can't be trained — or answer anyone." },
};

export function capabilityOnline(active: Readonly<Record<Foundation, boolean>>): boolean {
  return active.algorithms && active.data && active.compute;
}

export interface JourneyProgress {
  orderOk: boolean;
  leadsOk: boolean;
  loopsSeen: LoopId[];
  foundationsTested: Foundation[];
}

export function isJourneyComplete(p: JourneyProgress): boolean {
  return p.orderOk && p.leadsOk && p.loopsSeen.includes("inner") && p.loopsSeen.includes("outer") && new Set(p.foundationsTested).size === 3;
}
