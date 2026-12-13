/**
 * g08-e1 Teach Once — turn Maya's repeated explanations into a SKILL.md.
 * Matching is a deterministic, prewritten stand-in for semantic matching on descriptions.
 */

export interface Fragment {
  id: string;
  text: string;
  /** Appears in all three of Maya's monthly explanations. */
  repeated: boolean;
}

export const FRAGMENTS: Fragment[] = [
  { id: "pull", text: "Pull every delivery from last month's purchasing log.", repeated: true },
  { id: "flag", text: "Flag any delivery more than five days late.", repeated: true },
  { id: "rag", text: "Use the red-amber-green table: green on time, amber 1–5 days late, red over 5.", repeated: true },
  { id: "sort", text: "Sort suppliers worst-first and add one line of context for each red.", repeated: true },
  { id: "printer", text: "Oh, and the second-floor printer is broken again.", repeated: false },
  { id: "tom", text: "Remind me it's Tom's birthday on Friday.", repeated: false },
  { id: "kestrel", text: "This month, go easy on Kestrel — they warned us about the strike.", repeated: false },
];

/** Which fragments Maya said in each month — shown as the repetition evidence. */
export const MONTHS: Array<{ month: string; fragments: string[] }> = [
  { month: "January", fragments: ["pull", "flag", "rag", "sort", "printer"] },
  { month: "February", fragments: ["pull", "flag", "rag", "sort", "tom"] },
  { month: "March", fragments: ["pull", "flag", "rag", "sort", "kestrel"] },
];

export function repetitionCount(fragmentId: string): number {
  return MONTHS.filter((m) => m.fragments.includes(fragmentId)).length;
}

export type NameId = "supplier-report" | "My Skill!!" | "helper";
export const NAMES: Array<{ id: NameId; valid: boolean; note: string }> = [
  { id: "supplier-report", valid: true, note: "Lowercase, hyphenated and specific." },
  { id: "My Skill!!", valid: false, note: "Spaces and punctuation make a poor identifier." },
  { id: "helper", valid: false, note: "Valid format, but says nothing about the task." },
];

export type DescriptionId = "vague" | "precise" | "broad";
export const DESCRIPTIONS: Record<DescriptionId, string> = {
  vague: "Helps with reports.",
  precise:
    "Builds Nova's monthly supplier delivery report: pulls late deliveries, flags delays over five days and formats a red-amber-green table. Use when asked for the supplier report or a late-delivery summary.",
  broad: "Everything to do with suppliers, deliveries, purchasing, invoices and contracts.",
};

export interface TestRequest {
  id: string;
  text: string;
  shouldTrigger: boolean;
}

export const REQUESTS: TestRequest[] = [
  { id: "r1", text: "Can you do this month's supplier report?", shouldTrigger: true },
  { id: "r2", text: "Which deliveries were late in March?", shouldTrigger: true },
  { id: "r3", text: "Draft a thank-you note to Kestrel for the rush order.", shouldTrigger: false },
  { id: "r4", text: "Summarise the quarterly sales report for Sarah.", shouldTrigger: false },
];

/** Simulated matching outcome for each description × request. */
const MATCHES: Record<DescriptionId, Record<string, boolean>> = {
  vague: { r1: true, r2: false, r3: false, r4: true },
  precise: { r1: true, r2: true, r3: false, r4: false },
  broad: { r1: true, r2: true, r3: true, r4: false },
};

export function triggers(description: DescriptionId, requestId: string): boolean {
  return MATCHES[description][requestId] ?? false;
}

export interface TestResult {
  id: string;
  triggered: boolean;
  correct: boolean;
}

export function runTests(description: DescriptionId): { results: TestResult[]; allCorrect: boolean } {
  const results = REQUESTS.map((r) => {
    const triggered = triggers(description, r.id);
    return { id: r.id, triggered, correct: triggered === r.shouldTrigger };
  });
  return { results, allCorrect: results.every((r) => r.correct) };
}

export interface Draft {
  name: NameId | null;
  description: DescriptionId | null;
  fragments: string[];
}

export function instructionsVerdict(fragments: readonly string[]): { missing: string[]; noise: string[]; ok: boolean } {
  const chosen = new Set(fragments);
  const missing = FRAGMENTS.filter((f) => f.repeated && !chosen.has(f.id)).map((f) => f.id);
  const noise = FRAGMENTS.filter((f) => !f.repeated && chosen.has(f.id)).map((f) => f.id);
  return { missing, noise, ok: missing.length === 0 && noise.length === 0 };
}

export function skillMarkdown(d: Draft): string {
  const body = FRAGMENTS.filter((f) => d.fragments.includes(f.id))
    .map((f, i) => `${i + 1}. ${f.text}`)
    .join("\n");
  return [
    "---",
    `name: ${d.name ?? "…"}`,
    `description: ${d.description ? DESCRIPTIONS[d.description] : "…"}`,
    "---",
    "",
    "# Monthly supplier report",
    "",
    body || "(choose the instructions)",
  ].join("\n");
}

export function isSkillReady(d: Draft): boolean {
  const name = NAMES.find((n) => n.id === d.name);
  return !!name?.valid && d.description !== null && instructionsVerdict(d.fragments).ok;
}

export function isTeachOnceComplete(d: Draft, testedDescription: DescriptionId | null): boolean {
  return isSkillReady(d) && testedDescription === d.description && d.description !== null && runTests(d.description).allCorrect;
}
