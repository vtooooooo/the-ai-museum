/** g04-e3 The Context Laboratory — illustrative 0–100 scores following stated rules. */

export type Thinking = "none" | "low" | "medium" | "high";
export type MissionId = "manual" | "faq";

export interface LabSettings {
  thinking: Thinking;
  retrieval: boolean;
  caching: boolean;
  compaction: boolean;
  memory: boolean;
}

export const START_SETTINGS: LabSettings = { thinking: "none", retrieval: false, caching: false, compaction: false, memory: false };

export interface Scores {
  quality: number;
  resources: number;
  time: number;
}

export interface Target {
  metric: keyof Scores;
  op: ">=" | "<=";
  value: number;
}

interface Effect {
  quality: number;
  resources: number;
  time: number;
}

export interface Mission {
  id: MissionId;
  name: string;
  brief: string;
  base: Scores;
  targets: Target[];
  thinking: Record<Thinking, Effect>;
  retrieval: Effect;
  caching: Effect;
  compaction: Effect;
  memory: Effect;
}

const THINK_COST: Record<Thinking, { resources: number; time: number }> = {
  none: { resources: 0, time: 0 },
  low: { resources: 8, time: 10 },
  medium: { resources: 16, time: 20 },
  high: { resources: 30, time: 35 },
};

export const MISSIONS: Record<MissionId, Mission> = {
  manual: {
    id: "manual",
    name: "The hard question",
    brief: "Why does press line 3 lose pressure only on night shifts? The answer is buried in a 400-page maintenance manual and two years of logs.",
    base: { quality: 40, resources: 70, time: 50 },
    targets: [
      { metric: "quality", op: ">=", value: 80 },
      { metric: "resources", op: "<=", value: 70 },
    ],
    thinking: {
      none: { quality: 0, ...THINK_COST.none },
      low: { quality: 10, ...THINK_COST.low },
      medium: { quality: 20, ...THINK_COST.medium },
      high: { quality: 28, ...THINK_COST.high },
    },
    retrieval: { quality: 25, resources: -40, time: -15 },
    caching: { quality: 0, resources: -10, time: -10 },
    compaction: { quality: 5, resources: -10, time: 0 },
    memory: { quality: 0, resources: 5, time: 0 },
  },
  faq: {
    id: "faq",
    name: "The repeated question",
    brief: "Two hundred operators a day ask the same thing: how do I reset the line-3 safety interlock? The answer is one page.",
    base: { quality: 70, resources: 60, time: 50 },
    targets: [
      { metric: "quality", op: ">=", value: 60 },
      { metric: "resources", op: "<=", value: 35 },
      { metric: "time", op: "<=", value: 35 },
    ],
    thinking: {
      none: { quality: 0, ...THINK_COST.none },
      low: { quality: 3, ...THINK_COST.low },
      medium: { quality: 4, ...THINK_COST.medium },
      high: { quality: 5, ...THINK_COST.high },
    },
    retrieval: { quality: 10, resources: -15, time: -5 },
    caching: { quality: 0, resources: -30, time: -25 },
    compaction: { quality: 0, resources: -5, time: 0 },
    memory: { quality: 0, resources: -5, time: 0 },
  },
};

export const EFFECT_NOTES: Record<"thinking" | "retrieval" | "caching" | "compaction" | "memory", string> = {
  thinking: "Deeper reasoning, paid for in time and resources.",
  retrieval: "Fetch only the relevant pages instead of loading everything.",
  caching: "Reuse the processed form of a repeated prefix.",
  compaction: "Summarise older context so the important parts stay in focus.",
  memory: "Keep useful facts across sessions — useful when they're relevant.",
};

const clamp = (n: number) => Math.max(0, Math.min(100, n));

export function scoreMission(m: Mission, s: LabSettings): Scores {
  const parts: Effect[] = [m.thinking[s.thinking]];
  if (s.retrieval) parts.push(m.retrieval);
  if (s.caching) parts.push(m.caching);
  if (s.compaction) parts.push(m.compaction);
  if (s.memory) parts.push(m.memory);
  const sum = parts.reduce((a, e) => ({ quality: a.quality + e.quality, resources: a.resources + e.resources, time: a.time + e.time }), { ...m.base });
  return { quality: clamp(sum.quality), resources: clamp(sum.resources), time: clamp(sum.time) };
}

export function meets(t: Target, s: Scores): boolean {
  return t.op === ">=" ? s[t.metric] >= t.value : s[t.metric] <= t.value;
}

export function missionPasses(m: Mission, s: LabSettings): boolean {
  const sc = scoreMission(m, s);
  return m.targets.every((t) => meets(t, sc));
}
