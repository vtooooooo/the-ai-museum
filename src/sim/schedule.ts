/**
 * Wake Up — a morning schedule that the simulated assistant writes, personalises and revises.
 * A schedule is a wake time plus blocks in order; times are derived, so edits never drift.
 */
import { findKey, fmtDuration, fmtTime, hasAny, norm, parseMinutes, parseTime } from "./text";

export type HabitId = "coffee" | "meditate" | "news" | "dog" | "journal";
export type BlockId = "wake" | HabitId | "workout" | "shower" | "breakfast" | "commute";

export const HABITS: Record<HabitId, { label: string; minutes: number }> = {
  coffee: { label: "Coffee", minutes: 10 },
  meditate: { label: "Meditate", minutes: 10 },
  news: { label: "Read the news", minutes: 10 },
  dog: { label: "Walk the dog", minutes: 15 },
  journal: { label: "Write in a journal", minutes: 10 },
};

export interface Weather {
  summary: string;
  rain: boolean;
  tempC: number;
}

/** What the assistant "remembers" about the weather — written for the museum, and wrong. */
export const GUESSED_WEATHER: Weather = { summary: "Sunny all morning, 22°C — no jacket needed", rain: false, tempC: 22 };
/** What the (simulated) weather app reports. */
export const WEATHER_APP: Weather = { summary: "Rain from 8:00 AM, 13°C", rain: true, tempC: 13 };
export const RAIN_EXTRA_TRAVEL = 15;

export interface Block {
  id: BlockId;
  label: string;
  minutes: number;
  note?: string;
}

export interface Morning {
  wake: number;
  workStart: number;
  blocks: Block[];
  weather: Weather;
  weatherVerified: boolean;
}

export interface MorningInput {
  wake?: number;
  workStart?: number;
  habits?: HabitId[];
  commute?: number;
}

export const DEFAULT_INPUT = { wake: 6 * 60, workStart: 9 * 60, habits: ["coffee"] as HabitId[], commute: 45 };
const BUFFER = 10;

export function planMorning(input: MorningInput = {}, weather: Weather = GUESSED_WEATHER, weatherVerified = false): Morning {
  const wake = input.wake ?? DEFAULT_INPUT.wake;
  const workStart = input.workStart ?? DEFAULT_INPUT.workStart;
  const habits = input.habits ?? DEFAULT_INPUT.habits;
  const commute = (input.commute ?? DEFAULT_INPUT.commute) + (weatherVerified && weather.rain ? RAIN_EXTRA_TRAVEL : 0);
  const blocks: Block[] = [{ id: "wake", label: "Wake up and drink water", minutes: 10 }];
  for (const h of habits) blocks.push({ id: h, label: HABITS[h].label, minutes: HABITS[h].minutes });
  const fixed: Block[] = [
    { id: "shower", label: "Shower and get dressed", minutes: 25 },
    { id: "breakfast", label: "Breakfast", minutes: 20 },
    { id: "commute", label: "Travel to work", minutes: commute, note: weatherNote(weather, weatherVerified) },
  ];
  const used = [...blocks, ...fixed].reduce((s, b) => s + b.minutes, 0);
  const free = workStart - wake - used - BUFFER;
  const workout = Math.max(15, Math.min(60, Math.floor(free / 5) * 5));
  blocks.push({ id: "workout", label: "Workout", minutes: workout });
  return { wake, workStart, blocks: [...blocks, ...fixed], weather, weatherVerified };
}

function weatherNote(w: Weather, verified: boolean) {
  return verified ? `${w.summary}${w.rain ? " — take an umbrella" : ""}` : w.summary;
}

export interface TimedBlock extends Block {
  start: number;
  end: number;
}

export function timeline(m: Morning): TimedBlock[] {
  let t = m.wake;
  return m.blocks.map((b) => {
    const tb = { ...b, start: t, end: t + b.minutes };
    t += b.minutes;
    return tb;
  });
}

export function arrival(m: Morning): number {
  return m.wake + m.blocks.reduce((s, b) => s + b.minutes, 0);
}

/** Minutes late (positive) or early (negative). */
export function lateBy(m: Morning): number {
  return arrival(m) - m.workStart;
}

export function workoutMinutes(m: Morning): number {
  return m.blocks.find((b) => b.id === "workout")?.minutes ?? 0;
}

/** Switch the schedule to the verified forecast: the travel note changes and rain slows the journey. */
export function applyVerifiedWeather(m: Morning, w: Weather = WEATHER_APP): Morning {
  return {
    ...m,
    weather: w,
    weatherVerified: true,
    blocks: m.blocks.map((b) =>
      b.id === "commute" ? { ...b, minutes: b.minutes + (w.rain && !(m.weatherVerified && m.weather.rain) ? RAIN_EXTRA_TRAVEL : 0), note: weatherNote(w, true) } : b,
    ),
  };
}

/** Blocks whose start time or length differ between two schedules. */
export function changedBlocks(a: Morning, b: Morning): BlockId[] {
  const ta = new Map(timeline(a).map((x) => [x.id, x]));
  return timeline(b)
    .filter((x) => {
      const o = ta.get(x.id);
      return !o || o.start !== x.start || o.minutes !== x.minutes || o.note !== x.note;
    })
    .map((x) => x.id);
}

/* ---------------- Exhibit 1: the first request ---------------- */

const PLAN_WORDS = ["plan", "schedule", "morning", "routine", "day", "organise", "organize", "timetable", "agenda"];

export type Reply<T> = { ok: true; result: T; reply: string } | { ok: false; reply: string };

export function firstRequest(text: string): Reply<Morning> {
  if (!norm(text)) return { ok: false, reply: "Ask me something — for example “Plan my morning”." };
  if (!hasAny(text, PLAN_WORDS)) {
    return { ok: false, reply: "I can only help plan your morning here. Try “Plan my morning, I start work at 9”." };
  }
  const input: MorningInput = {};
  const t = norm(text);
  const wakeMatch = t.match(/(?:wake|get up|up)[^0-9]{0,12}(\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)?)/);
  if (wakeMatch) input.wake = parseTime(`at ${wakeMatch[1]}`) ?? undefined;
  const workMatch = t.match(/(?:work|job|office|start)[^0-9]{0,14}(\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)?)/);
  if (workMatch) input.workStart = parseTime(`at ${workMatch[1]}`) ?? undefined;
  if (input.wake !== undefined && input.workStart !== undefined && input.workStart - input.wake < 90) {
    return { ok: false, reply: "That leaves less than 90 minutes before work — when do you wake up, and when does work start?" };
  }
  const m = planMorning(input);
  const extras = [input.wake !== undefined && `you wake at ${fmtTime(m.wake)}`, input.workStart !== undefined && `work starts at ${fmtTime(m.workStart)}`].filter(Boolean);
  return {
    ok: true,
    result: m,
    reply: `Here's a plan for your morning${extras.length ? ` — ${extras.join(" and ")}` : ""}. ${m.weather.summary}.`,
  };
}

/* ---------------- Exhibit 4: revise in your own words ---------------- */

const TARGETS: Record<Exclude<BlockId, "wake">, readonly string[]> = {
  workout: ["workout", "exercise", "gym", "training", "run", "jog"],
  breakfast: ["breakfast", "eating", "meal"],
  shower: ["shower", "get dressed", "getting ready", "dressing", "bath"],
  commute: ["commute", "travel", "drive", "bus", "train", "journey", "trip"],
  coffee: ["coffee"],
  meditate: ["meditate", "meditation"],
  news: ["news", "newspaper"],
  dog: ["dog", "walk the dog"],
  journal: ["journal", "diary"],
};

function relabel(m: Morning, blocks: Block[]): Morning {
  return { ...m, blocks };
}

function resize(m: Morning, id: BlockId, minutes: number): Morning {
  return relabel(
    m,
    m.blocks.map((b) => (b.id === id ? { ...b, minutes: Math.max(id === "workout" ? 10 : 5, minutes) } : b)),
  );
}

export function reviseMorning(m: Morning, text: string): Reply<Morning> {
  const t = norm(text);
  if (!t) return { ok: false, reply: "Tell me what to change — for example “shorter workout” or “wake up at 5:45”." };
  const minutes = parseMinutes(t);
  const late = Math.max(0, lateBy(m));

  // Wake earlier / wake at a time.
  if (hasAny(t, ["wake", "get up", "alarm", "earlier alarm"])) {
    const at = parseTime(t);
    if (at !== null) {
      if (at >= m.workStart - 60) return { ok: false, reply: `Waking at ${fmtTime(at)} leaves no time before work. Pick an earlier time.` };
      return { ok: true, result: { ...m, wake: at }, reply: `Done — you wake at ${fmtTime(at)}.` };
    }
    if (hasAny(t, ["earlier"])) {
      const by = minutes ?? Math.max(15, late);
      return { ok: true, result: { ...m, wake: m.wake - by }, reply: `Done — your alarm moves ${by} minutes earlier, to ${fmtTime(m.wake - by)}.` };
    }
    if (hasAny(t, ["later"])) {
      const by = minutes ?? 15;
      return { ok: true, result: { ...m, wake: m.wake + by }, reply: `Done — you wake ${by} minutes later, at ${fmtTime(m.wake + by)}.` };
    }
  }

  // Make it work / don't be late — the assistant proposes the smallest change.
  if (hasAny(t, ["fix", "late", "on time", "make it work", "sort it out", "leave earlier", "leave on time"]) && !findKey(t, TARGETS)) {
    if (late === 0) return { ok: true, result: m, reply: "You already arrive on time — nothing to change." };
    const w = workoutMinutes(m);
    if (w - late >= 15) {
      return { ok: true, result: resize(m, "workout", w - late), reply: `Your workout is ${late} minutes shorter, so you leave on time.` };
    }
    return { ok: true, result: { ...m, wake: m.wake - late }, reply: `Your alarm moves ${late} minutes earlier, so you leave on time.` };
  }

  const target = findKey(t, TARGETS);
  if (!target) {
    return { ok: false, reply: "I'm not sure what to change. Try “shorter workout”, “skip the news” or “wake up at 5:45”." };
  }
  const block = m.blocks.find((b) => b.id === target);
  const name = TARGETS[target][0];

  if (target === "commute" && hasAny(t, ["shorter", "less", "faster", "quicker", "cut", "reduce"])) {
    return { ok: false, reply: "Travel time depends on the traffic and rain — I can't shorten it. Try leaving earlier or a shorter workout." };
  }

  if (hasAny(t, ["skip", "remove", "drop", "delete", "cancel", "no", "without"])) {
    if (!block) return { ok: false, reply: `There's no ${name} in your morning.` };
    if (target === "commute" || target === "shower" || target === "breakfast") {
      return { ok: false, reply: `I'd keep ${block.label.toLowerCase()} — try making it shorter instead.` };
    }
    return { ok: true, result: relabel(m, m.blocks.filter((b) => b.id !== target)), reply: `Removed ${block.label.toLowerCase()}.` };
  }

  if (!block) {
    if (target in HABITS && hasAny(t, ["add", "include", "want", "do", "have"])) {
      const h = HABITS[target as HabitId];
      const blocks = [...m.blocks];
      blocks.splice(1, 0, { id: target, label: h.label, minutes: h.minutes });
      return { ok: true, result: relabel(m, blocks), reply: `Added ${h.label.toLowerCase()} (${h.minutes} min).` };
    }
    return { ok: false, reply: `There's no ${name} in your morning to change.` };
  }

  const to = t.match(/\bto\s+(\d+)\s*(?:min|minutes|mins)\b/);
  if (to) {
    const v = parseInt(to[1]!, 10);
    return { ok: true, result: resize(m, target, v), reply: `${block.label} is now ${fmtDuration(v)}.` };
  }
  if (hasAny(t, ["shorter", "less", "cut", "reduce", "quicker", "faster", "shorten", "trim"])) {
    const by = minutes ?? (late > 0 ? late : 10);
    return { ok: true, result: resize(m, target, block.minutes - by), reply: `${block.label} is ${by} minutes shorter.` };
  }
  if (hasAny(t, ["longer", "more", "extend", "extra"])) {
    const by = minutes ?? 10;
    return { ok: true, result: resize(m, target, block.minutes + by), reply: `${block.label} is ${by} minutes longer.` };
  }
  if (minutes) return { ok: true, result: resize(m, target, minutes), reply: `${block.label} is now ${fmtDuration(minutes)}.` };
  return { ok: false, reply: `What should change about ${block.label.toLowerCase()}? Try “shorter ${name}” or “${name} 20 minutes”.` };
}
