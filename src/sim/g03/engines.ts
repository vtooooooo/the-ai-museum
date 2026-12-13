/** g03-e2 Choose Your Engine — qualitative model-family fit. No benchmarks, no prices. */

export type Engine = "haiku" | "sonnet" | "opus" | "fable";

export const ENGINES: Record<Engine, { name: string; tier: number; position: string; speed: string; cost: string }> = {
  haiku: { name: "Haiku", tier: 1, position: "Fastest and most cost-effective; high volume, low complexity", speed: "Fastest", cost: "Lowest" },
  sonnet: { name: "Sonnet", tier: 2, position: "Balances intelligence, speed and cost; everyday business work", speed: "Fast", cost: "Moderate" },
  opus: { name: "Opus", tier: 3, position: "Advanced intelligence at higher cost; deep reasoning, complex coding", speed: "Slower", cost: "Higher" },
  fable: { name: "Fable", tier: 4, position: "More expensive than Opus; for the toughest challenges", speed: "Slowest", cost: "Highest" },
};

export const ENGINE_ORDER: Engine[] = ["haiku", "sonnet", "opus", "fable"];

export interface Job {
  id: string;
  title: string;
  detail: string;
  need: Engine;
  volume: "very high" | "high" | "medium" | "low";
  why: string;
}

export const JOBS: Job[] = [
  { id: "tag", title: "Tag a million support tickets a month", detail: "Each ticket gets one of eight category labels.", need: "haiku", volume: "very high", why: "Simple, repetitive and enormous in volume: speed and low cost matter most." },
  { id: "chat", title: "Triage shop-floor questions in real time", detail: "Operators expect an answer while they stand at the machine.", need: "haiku", volume: "high", why: "Short, simple questions where waiting is the real cost." },
  { id: "report", title: "Draft the weekly operations report", detail: "Combine downtime, output and incidents into a clear page for Maya.", need: "sonnet", volume: "medium", why: "Everyday business writing: balanced quality, speed and cost." },
  { id: "refactor", title: "Refactor the 20-year-old line-control software", detail: "Undocumented code that keeps three plants running.", need: "opus", volume: "low", why: "Deep reasoning about complex code justifies a more capable engine." },
  { id: "schedule", title: "Redesign production scheduling across 12 plants", detail: "Thousands of interacting constraints; no one has solved it yet.", need: "fable", volume: "low", why: "Among the toughest problems Nova has — rare, high-stakes and genuinely hard." },
];

export type Fit = "under" | "fit" | "over";

export function fitOf(chosen: Engine, need: Engine): Fit {
  const d = ENGINES[chosen].tier - ENGINES[need].tier;
  return d < 0 ? "under" : d === 0 ? "fit" : "over";
}

/** Illustrative relative weights (not prices) used only to show the direction of cost. */
export const RELATIVE_WEIGHT: Record<Engine, number> = { haiku: 1, sonnet: 3, opus: 5, fable: 8 };
const VOLUME_FACTOR: Record<Job["volume"], number> = { "very high": 20, high: 8, medium: 2, low: 1 };

export function relativeSpend(assign: Readonly<Record<string, Engine | undefined>>): number {
  return JOBS.reduce((sum, j) => {
    const e = assign[j.id];
    return e ? sum + RELATIVE_WEIGHT[e] * VOLUME_FACTOR[j.volume] : sum;
  }, 0);
}

export function idealSpend(): number {
  return JOBS.reduce((sum, j) => sum + RELATIVE_WEIGHT[j.need] * VOLUME_FACTOR[j.volume], 0);
}

export function judgeEngines(assign: Readonly<Record<string, Engine | undefined>>) {
  const results = JOBS.map((j) => {
    const e = assign[j.id];
    return { id: j.id, fit: e ? fitOf(e, j.need) : null };
  });
  const allAssigned = results.every((r) => r.fit !== null);
  const under = results.filter((r) => r.fit === "under").length;
  const over = results.filter((r) => r.fit === "over").length;
  const fits = results.filter((r) => r.fit === "fit").length;
  return { results, allAssigned, under, over, fits, passed: allAssigned && under === 0 };
}
