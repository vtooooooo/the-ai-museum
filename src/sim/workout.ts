/** Work Out — a small exercise library and the rules the simulated planner follows. */
import { norm } from "./text";

export type Part = "shoulders" | "chest" | "biceps" | "triceps" | "legs" | "abs";
export type Equip = "none" | "dumbbells" | "barbell" | "machines" | "bands";
export type Goal = "strength" | "muscle" | "endurance" | "fitness";
export type Intensity = "easy" | "normal" | "hard";

export const PARTS: Record<Part, string> = { shoulders: "Shoulders", chest: "Chest", biceps: "Biceps", triceps: "Triceps", legs: "Legs", abs: "Abs" };
export const EQUIPMENT: Record<Equip, string> = { none: "No equipment", dumbbells: "Dumbbells", barbell: "Barbell", machines: "Gym machines", bands: "Resistance bands" };
export const GOALS: Record<Goal, string> = { strength: "Get stronger", muscle: "Build muscle", endurance: "Build stamina", fitness: "Stay fit" };

interface ExDef {
  id: string;
  name: string;
  part: Part;
  equip: Equip;
}

export const LIBRARY: ExDef[] = [
  { id: "pike", name: "Pike push-ups", part: "shoulders", equip: "none" },
  { id: "plank-taps", name: "Plank shoulder taps", part: "shoulders", equip: "none" },
  { id: "arm-circles", name: "Arm circles", part: "shoulders", equip: "none" },
  { id: "db-press", name: "Dumbbell shoulder press", part: "shoulders", equip: "dumbbells" },
  { id: "lat-raise", name: "Lateral raises", part: "shoulders", equip: "dumbbells" },
  { id: "ohp", name: "Overhead barbell press", part: "shoulders", equip: "barbell" },
  { id: "band-pull", name: "Band pull-aparts", part: "shoulders", equip: "bands" },
  { id: "pushup", name: "Push-ups", part: "chest", equip: "none" },
  { id: "wide-pushup", name: "Wide push-ups", part: "chest", equip: "none" },
  { id: "incline-pushup", name: "Incline push-ups", part: "chest", equip: "none" },
  { id: "db-bench", name: "Dumbbell bench press", part: "chest", equip: "dumbbells" },
  { id: "db-fly", name: "Dumbbell flyes", part: "chest", equip: "dumbbells" },
  { id: "bench", name: "Barbell bench press", part: "chest", equip: "barbell" },
  { id: "chest-press", name: "Chest press machine", part: "chest", equip: "machines" },
  { id: "chinup", name: "Chin-ups", part: "biceps", equip: "none" },
  { id: "towel-curl", name: "Towel curls", part: "biceps", equip: "none" },
  { id: "table-row", name: "Under-table rows", part: "biceps", equip: "none" },
  { id: "db-curl", name: "Dumbbell curls", part: "biceps", equip: "dumbbells" },
  { id: "hammer", name: "Hammer curls", part: "biceps", equip: "dumbbells" },
  { id: "bb-curl", name: "Barbell curls", part: "biceps", equip: "barbell" },
  { id: "band-curl", name: "Band curls", part: "biceps", equip: "bands" },
  { id: "dips", name: "Chair dips", part: "triceps", equip: "none" },
  { id: "diamond", name: "Diamond push-ups", part: "triceps", equip: "none" },
  { id: "close-pushup", name: "Close-grip push-ups", part: "triceps", equip: "none" },
  { id: "kickback", name: "Dumbbell kickbacks", part: "triceps", equip: "dumbbells" },
  { id: "oh-ext", name: "Overhead triceps extension", part: "triceps", equip: "dumbbells" },
  { id: "pushdown", name: "Cable push-downs", part: "triceps", equip: "machines" },
  { id: "band-ext", name: "Band triceps extensions", part: "triceps", equip: "bands" },
  { id: "squat", name: "Bodyweight squats", part: "legs", equip: "none" },
  { id: "lunge", name: "Walking lunges", part: "legs", equip: "none" },
  { id: "bridge", name: "Glute bridges", part: "legs", equip: "none" },
  { id: "wall-sit", name: "Wall sit", part: "legs", equip: "none" },
  { id: "goblet", name: "Goblet squats", part: "legs", equip: "dumbbells" },
  { id: "rdl", name: "Dumbbell deadlifts", part: "legs", equip: "dumbbells" },
  { id: "bb-squat", name: "Barbell squats", part: "legs", equip: "barbell" },
  { id: "leg-press", name: "Leg press", part: "legs", equip: "machines" },
  { id: "crunch", name: "Crunches", part: "abs", equip: "none" },
  { id: "plank", name: "Plank", part: "abs", equip: "none" },
  { id: "leg-raise", name: "Lying leg raises", part: "abs", equip: "none" },
  { id: "bicycle", name: "Bicycle crunches", part: "abs", equip: "none" },
  { id: "russian", name: "Russian twists", part: "abs", equip: "dumbbells" },
  { id: "cable-crunch", name: "Cable crunches", part: "abs", equip: "machines" },
];

export interface Exercise {
  id: string;
  name: string;
  part: Part;
  sets: number;
  reps: number;
  rest: number; // seconds
  own?: boolean;
}

export interface WorkoutParams {
  goal: Goal;
  part: Part;
  equipment: Equip[];
  minutes: number;
}

const SCHEME: Record<Goal, { sets: number; reps: number; rest: number }> = {
  strength: { sets: 4, reps: 6, rest: 120 },
  muscle: { sets: 3, reps: 10, rest: 75 },
  endurance: { sets: 2, reps: 15, rest: 45 },
  fitness: { sets: 3, reps: 12, rest: 60 },
};

export const WARM_UP = 5;

export function available(part: Part, equipment: Equip[]): ExDef[] {
  const kit = new Set<Equip>(["none", ...equipment]);
  return LIBRARY.filter((e) => e.part === part && kit.has(e.equip));
}

export function estimateMinutes(list: Exercise[]): number {
  const secs = list.reduce((s, e) => s + e.sets * (e.reps * 4 + e.rest), 0);
  return WARM_UP + Math.round(secs / 60);
}

function withScheme(d: ExDef | { id: string; name: string; part: Part }, goal: Goal, own = false): Exercise {
  return { id: d.id, name: d.name, part: d.part, ...SCHEME[goal], ...(own ? { own: true } : {}) };
}

/** Pick exercises for the part and kit, as many as fit the time. Equipment exercises come first. */
export function planWorkout(p: WorkoutParams): Exercise[] {
  const pool = [...available(p.part, p.equipment)].sort((a, b) => Number(a.equip === "none") - Number(b.equip === "none"));
  const out: Exercise[] = [];
  for (const d of pool) {
    const next = [...out, withScheme(d, p.goal)];
    if (out.length >= 2 && estimateMinutes(next) > p.minutes) break;
    out.push(next[next.length - 1]!);
    if (out.length === 6) break;
  }
  return out;
}

/** Organise the visitor's own exercises: recognise known ones, keep the rest as written. */
export function organiseOwn(names: string[], p: WorkoutParams): Exercise[] {
  return names
    .map((n) => n.trim())
    .filter(Boolean)
    .map((n, i) => {
      const t = norm(n);
      const known = LIBRARY.find((e) => norm(e.name) === t || norm(e.name).includes(t) || t.includes(norm(e.name).replace(/s$/, "")));
      return known ? withScheme(known, p.goal, true) : withScheme({ id: `own-${i}-${t.replace(/\s+/g, "-")}`, name: n, part: p.part }, p.goal, true);
    });
}

/** A different exercise for the same muscle with the same kit, or null when there is none. */
export function replacement(list: Exercise[], index: number, p: WorkoutParams): Exercise | null {
  const cur = list[index];
  if (!cur) return null;
  const used = new Set(list.map((e) => e.id));
  const pool = available(cur.part, p.equipment).filter((d) => !used.has(d.id));
  const d = pool[0];
  return d ? { ...withScheme(d, p.goal), sets: cur.sets, reps: cur.reps, rest: cur.rest } : null;
}

export function applyIntensity(list: Exercise[], from: Intensity, to: Intensity): Exercise[] {
  const level = { easy: -1, normal: 0, hard: 1 };
  const d = level[to] - level[from];
  return list.map((e) => ({ ...e, sets: Math.max(1, e.sets + d) }));
}
