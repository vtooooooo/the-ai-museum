/**
 * g01-e3 The Memory Chamber — a finite context window (illustrative token counts).
 *
 * Rules (deterministic):
 *  - Items load in the order the visitor chooses. Capacity is fixed.
 *  - "drop-oldest" removes items from the start of the load order until everything fits.
 *  - "summarise" condenses every document (not the instructions) to 25%; specific figures are lost.
 *  - "retrieve" keeps documents in a library and loads only the passage relevant to the question.
 *  - The answer to the question depends only on what is in context and in what form.
 */

export const CAPACITY = 10_000;

export type ItemId = "instructions" | "manual" | "contract" | "log" | "email" | "notes";

export interface ContextItem {
  id: ItemId;
  title: string;
  kind: "instruction" | "document" | "message";
  tokens: number;
  description: string;
}

export const ITEMS: ContextItem[] = [
  { id: "instructions", title: "Atlas's instructions", kind: "instruction", tokens: 400, description: "“You are Nova's operations assistant. Always cite the manual section you used.”" },
  { id: "manual", title: "Line 3 safety manual", kind: "document", tokens: 4_800, description: "12 sections. The torque limit is in section 7 — right in the middle." },
  { id: "contract", title: "Kestrel supplier contract", kind: "document", tokens: 2_600, description: "Pricing, delivery terms, penalties." },
  { id: "log", title: "Maintenance log (30 days)", kind: "document", tokens: 1_900, description: "Every fault, fix and inspection on the shop floor." },
  { id: "email", title: "Email thread with Alex", kind: "message", tokens: 900, description: "Planning next week's sensor upgrade." },
  { id: "notes", title: "Monday meeting notes", kind: "message", tokens: 700, description: "Actions and owners from the ops stand-up." },
];

export const ITEM_BY_ID = Object.fromEntries(ITEMS.map((i) => [i.id, i])) as Record<ItemId, ContextItem>;

export const QUESTION = "What is the maximum torque setting for Line 3?";
export const TRUE_ANSWER = "85 Nm";

export type Form = "full" | "summary" | "passage";

export interface Loaded {
  id: ItemId;
  form: Form;
}

export type Strategy = "drop-oldest" | "summarise" | "retrieve";

export const STRATEGIES: Record<Strategy, { name: string; description: string }> = {
  "drop-oldest": { name: "Drop the oldest", description: "Remove whatever was loaded first until everything fits." },
  summarise: { name: "Summarise", description: "Condense each document to a short summary. Frees lots of space; loses detail." },
  retrieve: { name: "Retrieve selectively", description: "Keep documents in a library. Load only the passage the question needs." },
};

export const SUMMARY_RATIO = 0.25;
export const PASSAGE_TOKENS = 300;

export function tokensOf(entry: Loaded): number {
  const base = ITEM_BY_ID[entry.id].tokens;
  if (entry.form === "summary") return Math.round(base * SUMMARY_RATIO);
  if (entry.form === "passage") return PASSAGE_TOKENS;
  return base;
}

export function used(context: readonly Loaded[]): number {
  return context.reduce((sum, e) => sum + tokensOf(e), 0);
}

export function isOverflowing(context: readonly Loaded[]): boolean {
  return used(context) > CAPACITY;
}

export function load(context: readonly Loaded[], id: ItemId): Loaded[] {
  if (context.some((e) => e.id === id)) return [...context];
  return [...context, { id, form: "full" }];
}

export function unload(context: readonly Loaded[], id: ItemId): Loaded[] {
  return context.filter((e) => e.id !== id);
}

export function applyStrategy(context: readonly Loaded[], strategy: Strategy): { context: Loaded[]; removed: ItemId[] } {
  if (strategy === "drop-oldest") {
    const next = [...context];
    const removed: ItemId[] = [];
    while (next.length > 0 && used(next) > CAPACITY) {
      const first = next.shift();
      if (first) removed.push(first.id);
    }
    return { context: next, removed };
  }
  if (strategy === "summarise") {
    return {
      context: context.map((e) => (ITEM_BY_ID[e.id].kind === "document" ? { id: e.id, form: "summary" as const } : { ...e })),
      removed: [],
    };
  }
  // retrieve: instructions stay; only the manual passage relevant to the question is loaded.
  const next: Loaded[] = [];
  if (context.some((e) => e.id === "instructions")) next.push({ id: "instructions", form: "full" });
  next.push({ id: "manual", form: "passage" });
  const removed = context.filter((e) => e.id !== "instructions" && e.id !== "manual").map((e) => e.id);
  return { context: next, removed };
}

export type AnswerQuality = "correct-cited" | "correct-uncited" | "correct-at-risk" | "vague" | "missing" | "blocked";

export interface Answer {
  quality: AnswerQuality;
  reply: string;
  explanation: string;
}

/** Atlas's (simulated) answer given what is in its context. */
export function answer(context: readonly Loaded[]): Answer {
  if (isOverflowing(context)) {
    return {
      quality: "blocked",
      reply: "—",
      explanation: "The context is over capacity. Something must be removed, condensed or retrieved before Atlas can respond.",
    };
  }
  const manual = context.find((e) => e.id === "manual");
  const hasInstructions = context.some((e) => e.id === "instructions");
  if (!manual) {
    return {
      quality: "missing",
      reply: "I don't have Line 3's safety manual in front of me, so I can't give you a reliable torque setting.",
      explanation: "The manual isn't in context — dropped or never loaded — so the fact simply isn't available.",
    };
  }
  if (manual.form === "summary") {
    return {
      quality: "vague",
      reply: "The manual sets a maximum torque for Line 3 and warns against exceeding it, but my summary doesn't include the exact figure.",
      explanation: "Summarising kept the gist and lost the number. Compression always trades detail for space.",
    };
  }
  const passage = manual.form === "passage";
  const docsInContext = context.filter((e) => ITEM_BY_ID[e.id].kind !== "instruction" && e.form === "full").length;
  if (!hasInstructions) {
    return {
      quality: "correct-uncited",
      reply: `The maximum torque for Line 3 is ${TRUE_ANSWER}.`,
      explanation: "Correct — but the instruction to cite the manual was dropped, so Atlas no longer shows its source. Dropping the oldest material removed the rules set at the start.",
    };
  }
  if (!passage && docsInContext >= 3) {
    return {
      quality: "correct-at-risk",
      reply: `The maximum torque for Line 3 is ${TRUE_ANSWER} (Safety manual, §7.2).`,
      explanation: "Correct this time. But the figure sits mid-way through a long document in a crowded context — the zone where details are most easily overlooked. Retrieval would make this far more reliable.",
    };
  }
  return {
    quality: "correct-cited",
    reply: `The maximum torque for Line 3 is ${TRUE_ANSWER} (Safety manual, §7.2).`,
    explanation: passage
      ? "Retrieval loaded just the relevant passage: a small, focused context with the fact front and centre."
      : "With a lean context the fact is easy to find and the instruction to cite is still in place.",
  };
}

export interface MemoryProgress {
  overflowed: boolean;
  strategiesTried: Strategy[];
  asked: boolean;
}

export function isMemoryComplete(p: MemoryProgress): boolean {
  return p.overflowed && new Set(p.strategiesTried).size >= 2 && p.asked;
}

/**
 * Illustrative attention profile across a long context (0 = start, 1 = end):
 * a U-shape, higher at the edges. A teaching sketch of the primacy–recency tendency, not a measurement.
 */
export function attentionAt(x: number): number {
  const t = Math.min(1, Math.max(0, x));
  return 0.35 + 0.65 * Math.pow(2 * t - 1, 2);
}
