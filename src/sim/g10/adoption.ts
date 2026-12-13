/**
 * g10-e3 The Adoption Strategy — allocate 100 points per phase. Deterministic rules, fictional budget.
 */

export type Area = "technology" | "people" | "leadership" | "governance";
export type Phase = "activation" | "acceleration" | "expansion";

export const AREAS: Record<Area, { name: string; examples: string }> = {
  technology: { name: "Technology", examples: "Licences, SSO, integrations, advanced tools" },
  people: { name: "People", examples: "Training, champions, communities, hackathons" },
  leadership: { name: "Leadership", examples: "Executive sponsorship, visible use, celebrating wins" },
  governance: { name: "Governance", examples: "Policies, measurement, Center of Excellence" },
};

export const PHASES: Record<Phase, { name: string; timeline: string; objective: string; min: Partial<Record<Area, number>>; max?: Partial<Record<Area, number>> }> = {
  activation: {
    name: "Activation",
    timeline: "Months 1–2",
    objective: "Establish infrastructure, culture and initial adoption",
    min: { technology: 30, leadership: 20, people: 20, governance: 10 },
  },
  acceleration: {
    name: "Acceleration",
    timeline: "Months 2–6",
    objective: "Scale adoption and build internal expertise",
    min: { people: 40, leadership: 10, governance: 10 },
    max: { technology: 30 },
  },
  expansion: {
    name: "Expansion",
    timeline: "Month 6+",
    objective: "Maximise ROI and unlock new capabilities",
    min: { governance: 20, people: 20, technology: 20, leadership: 10 },
  },
};

export const PHASE_ORDER: Phase[] = ["activation", "acceleration", "expansion"];
export const BUDGET = 100;
export const STEP = 10;

export type Allocation = Record<Area, number>;

export const EVEN: Allocation = { technology: 25, people: 25, leadership: 25, governance: 25 };

export function total(a: Allocation): number {
  return a.technology + a.people + a.leadership + a.governance;
}

/** Move STEP points into/out of an area, never exceeding the budget or going below zero. */
export function adjust(a: Allocation, area: Area, delta: 1 | -1): Allocation {
  const next = { ...a };
  const change = delta * STEP;
  if (next[area] + change < 0) return a;
  if (total(a) + change > BUDGET) return a;
  next[area] += change;
  return next;
}

const ADVICE: Record<Phase, Partial<Record<Area, string>>> = {
  activation: {
    technology: "Without the infrastructure — access, SSO, integrations — nobody can start.",
    leadership: "Executive-led adoption sets the tone; without it, people wait to see if this is real.",
    people: "Early training and the first champions decide whether initial usage sticks.",
    governance: "A basic policy up front avoids a freeze later.",
  },
  acceleration: {
    people: "Scaling means people: training, champions, communities, hackathons.",
    leadership: "Leaders must keep celebrating and sharing successes.",
    governance: "Keep measuring leading indicators so you know what's working.",
    technology: "More tools won't fix adoption now — capability is the bottleneck.",
  },
  expansion: {
    governance: "A Center of Excellence and solid measurement turn pockets of success into the norm.",
    people: "Keep growing fluency as new teams join.",
    technology: "Advanced capabilities — Claude Code, API integrations — unlock new use cases.",
    leadership: "Sponsors decide where to expand next, based on evidence.",
  },
};

export function evaluate(phase: Phase, a: Allocation): { pass: boolean; issues: string[] } {
  const p = PHASES[phase];
  const issues: string[] = [];
  if (total(a) !== BUDGET) issues.push(`Allocate the full budget (${total(a)} of ${BUDGET}).`);
  for (const [area, min] of Object.entries(p.min) as Array<[Area, number]>) {
    if (a[area] < min) issues.push(`${AREAS[area].name} too low (${a[area]} < ${min}). ${ADVICE[phase][area] ?? ""}`.trim());
  }
  for (const [area, max] of Object.entries(p.max ?? {}) as Array<[Area, number]>) {
    if (a[area] > max) issues.push(`${AREAS[area].name} too high (${a[area]} > ${max}). ${ADVICE[phase][area] ?? ""}`.trim());
  }
  return { pass: issues.length === 0, issues };
}

export interface Indicators {
  leading: { activeUsers: number; featureUse: number; engagement: number };
  lagging: { timeSaved: number; quality: number; newCapabilities: number; businessImpact: number };
}

/** Indicators after the phases passed so far (illustrative %). */
export function indicators(passed: readonly Phase[], allocations: Partial<Record<Phase, Allocation>>): Indicators {
  const has = (p: Phase) => passed.includes(p);
  const people = (p: Phase) => allocations[p]?.people ?? 0;
  const lead = {
    activeUsers: (has("activation") ? 25 : 0) + (has("acceleration") ? 30 + Math.round(people("acceleration") / 5) : 0) + (has("expansion") ? 15 : 0),
    featureUse: (has("activation") ? 15 : 0) + (has("acceleration") ? 25 : 0) + (has("expansion") ? 25 : 0),
    engagement: (has("activation") ? 20 : 0) + (has("acceleration") ? 30 : 0) + (has("expansion") ? 20 : 0),
  };
  const lag = {
    timeSaved: (has("acceleration") ? 20 : 0) + (has("expansion") ? 35 : 0),
    quality: (has("acceleration") ? 10 : 0) + (has("expansion") ? 30 : 0),
    newCapabilities: has("expansion") ? 45 : 0,
    businessImpact: has("expansion") ? 40 : 0,
  };
  return { leading: lead, lagging: lag };
}

export type EnablerRole = "champion" | "trainer";

export const ROLE_STATEMENTS: Array<{ id: string; text: string; role: EnablerRole }> = [
  { id: "culture", text: "Drives cultural adoption inside their own team", role: "champion" },
  { id: "workshops", text: "Runs structured skill-building workshops", role: "trainer" },
  { id: "peer", text: "Gives everyday peer support at the next desk", role: "champion" },
  { id: "curriculum", text: "Delivers a structured curriculum to build organisational AI fluency", role: "trainer" },
  { id: "experiment", text: "Encourages colleagues to experiment and share what worked", role: "champion" },
  { id: "education", text: "Delivers formal education sessions on a schedule", role: "trainer" },
];

export function judgeRoles(a: Readonly<Record<string, EnablerRole | undefined>>) {
  const results = ROLE_STATEMENTS.map((s) => ({ id: s.id, answered: a[s.id] !== undefined, correct: a[s.id] === s.role }));
  return { results, allAnswered: results.every((r) => r.answered), allCorrect: results.every((r) => r.correct) };
}
