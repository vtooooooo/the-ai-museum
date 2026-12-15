/**
 * Pure, deterministic rules for the museum's interactions.
 * No answer has to be perfect: every activity completes once the visitor has had a go,
 * and the result tells them what was right.
 */
import type {
  ChoiceOption,
  MatchActivity,
  OrderActivity,
  PickManyActivity,
  SortActivity,
  SpotActivity,
  Verdict,
} from "@/content/types";

export type Outcome = "all" | "some" | "none";

export function outcomeOf(right: number, total: number): Outcome {
  if (total > 0 && right === total) return "all";
  return right > 0 ? "some" : "none";
}

export function verdictOutcome(v: Verdict): Outcome {
  return v === "best" ? "all" : v === "ok" ? "some" : "none";
}

export function bestOption(options: readonly ChoiceOption[]): ChoiceOption | undefined {
  return options.find((o) => o.verdict === "best");
}

/* pickMany */
export function checkPickMany(a: PickManyActivity, selected: ReadonlySet<string>) {
  const marks = a.items.map((i) => ({ id: i.id, right: selected.has(i.id) === i.correct }));
  const right = marks.filter((m) => m.right).length;
  return { marks, right, total: a.items.length, outcome: outcomeOf(right, a.items.length) };
}

/* order */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  if (from < 0 || from >= list.length || to < 0 || to >= list.length || from === to) return [...list];
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item as T);
  return next;
}

export function checkOrder(a: OrderActivity, current: readonly string[]) {
  const marks = a.steps.map((s, i) => current[i] === s.id);
  const right = marks.filter(Boolean).length;
  return { marks, right, total: a.steps.length, outcome: outcomeOf(right, a.steps.length) };
}

/* sort */
export function checkSort(a: SortActivity, placement: Readonly<Record<string, string>>) {
  const marks = a.items.map((i) => ({ id: i.id, right: placement[i.id] === i.group }));
  const right = marks.filter((m) => m.right).length;
  const complete = a.items.every((i) => placement[i.id] !== undefined);
  return { marks, right, total: a.items.length, complete, outcome: outcomeOf(right, a.items.length) };
}

/* match: links map left pair id -> right pair id */
export function checkMatch(a: MatchActivity, links: Readonly<Record<string, string>>) {
  const marks = a.pairs.map((p) => ({ id: p.id, right: links[p.id] === p.id }));
  const right = marks.filter((m) => m.right).length;
  const complete = a.pairs.every((p) => links[p.id] !== undefined);
  return { marks, right, total: a.pairs.length, complete, outcome: outcomeOf(right, a.pairs.length) };
}

/** Linking a left item to a right item that is already taken frees the old link. */
export function link(links: Readonly<Record<string, string>>, left: string, right: string): Record<string, string> {
  const next: Record<string, string> = {};
  for (const [l, r] of Object.entries(links)) if (r !== right && l !== left) next[l] = r;
  next[left] = right;
  return next;
}

/* spot: finished when the mistake is found, or after two misses (then it is shown). */
export const SPOT_TRIES = 2;
export function spotState(a: SpotActivity, tapped: readonly string[]) {
  const mistakes = a.parts.filter((p) => p.mistake).map((p) => p.id);
  const found = tapped.some((t) => mistakes.includes(t));
  const misses = tapped.filter((t) => !mistakes.includes(t)).length;
  const done = found || misses >= SPOT_TRIES;
  return { found, misses, done, outcome: (found ? (misses === 0 ? "all" : "some") : "none") as Outcome };
}
