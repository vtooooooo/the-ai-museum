/**
 * g01-e4 Two Kinds of Intelligence — classification + steerability console.
 */

export type Kind = "predictive" | "generative";

export interface System {
  id: string;
  name: string;
  detail: string;
  kind: Kind;
  why: string;
}

export const SYSTEMS: System[] = [
  { id: "fraud", name: "Payment fraud detection", detail: "Flags suspicious supplier invoices", kind: "predictive", why: "It outputs a label or score — fraud or not — learned from past patterns." },
  { id: "spam", name: "Inbox spam filter", detail: "Sorts junk out of Maya's email", kind: "predictive", why: "It classifies each email into a category." },
  { id: "recs", name: "Spare-parts recommendations", detail: "“Customers who bought this belt also bought…”", kind: "predictive", why: "It predicts what a customer is likely to want; it doesn't create anything new." },
  { id: "failure", name: "Motor failure forecast", detail: "Predicts which motor needs service next", kind: "predictive", why: "It forecasts a likelihood from sensor history." },
  { id: "newsletter", name: "Customer newsletter writer", detail: "Drafts the monthly update", kind: "generative", why: "It produces new text that didn't exist before." },
  { id: "code", name: "Dashboard code generator", detail: "Writes code for a stock dashboard", kind: "generative", why: "It generates new code from a description." },
];

export function judgeSort(assignment: Readonly<Record<string, string | undefined>>) {
  const results = SYSTEMS.map((s) => ({ id: s.id, placed: assignment[s.id] !== undefined, correct: assignment[s.id] === s.kind }));
  return {
    results,
    allPlaced: results.every((r) => r.placed),
    allCorrect: results.every((r) => r.correct),
    correctCount: results.filter((r) => r.correct).length,
  };
}

export type Audience = "engineers" | "customers";
export type Length = "one-sentence" | "paragraph";
export type ToneSetting = "formal" | "friendly";

export interface Settings {
  audience: Audience;
  length: Length;
  tone: ToneSetting;
}

export const STEER_REQUEST = "Describe the new Nova C-200 conveyor.";

export function settingsKey(s: Settings): string {
  return `${s.audience}|${s.length}|${s.tone}`;
}

/** Prewritten outputs for all eight settings. One deliberately breaks its own length constraint. */
export const OUTPUTS: Record<string, string> = {
  "engineers|one-sentence|formal":
    "The C-200 is a modular belt conveyor rated to 1.2 m/s with a 40 kg/m load capacity and a sealed 2.2 kW drive.",
  "engineers|one-sentence|friendly":
    "Think 1.2 m/s, 40 kg per metre and a sealed 2.2 kW drive you can swap in under an hour — that's the C-200.",
  "engineers|paragraph|formal":
    "The C-200 is a modular belt conveyor rated to 1.2 m/s with a 40 kg/m load capacity. It uses a sealed 2.2 kW drive, tool-free belt tensioning and standard M8 mounting rails. Sensor ports accept the existing Line 3 controllers without rewiring.",
  "engineers|paragraph|friendly":
    "Good news for the maintenance crew: the C-200 runs at up to 1.2 m/s and carries 40 kg per metre. The sealed 2.2 kW drive swaps out in under an hour, belts tension without tools, and it plugs straight into the Line 3 controllers you already have.",
  "customers|one-sentence|formal":
    "The C-200 moves your products faster and more reliably while taking up less floor space.",
  "customers|one-sentence|friendly":
    "Meet the C-200: faster, quieter and smaller than before! It's the easiest upgrade you'll make this year.",
  "customers|paragraph|formal":
    "The C-200 is Nova's most efficient conveyor to date. It moves products faster, runs more quietly and occupies less floor space than its predecessor. Maintenance is quicker too, keeping your line running when it matters.",
  "customers|paragraph|friendly":
    "Say hello to the C-200! It's faster, quieter and smaller than the conveyor it replaces, so your line keeps humming without taking over the floor. And when it needs a check-up, it's back in action in no time.",
};

export function outputFor(s: Settings): string {
  return OUTPUTS[settingsKey(s)] ?? "";
}

export function countSentences(text: string): number {
  return text.split(/(?<=[.!?])\s+(?=[A-Z])/).filter((t) => t.trim().length > 0).length;
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export interface ConstraintCheck {
  met: boolean;
  message: string;
}

/** Checks the length instruction against the actual output — the visitor's discernment, automated. */
export function checkLength(s: Settings): ConstraintCheck {
  const text = outputFor(s);
  const n = countSentences(text);
  if (s.length === "one-sentence") {
    return n === 1
      ? { met: true, message: "Asked for one sentence — got one." }
      : { met: false, message: `Asked for one sentence — got ${n}. The instruction steered the output, but didn't guarantee it.` };
  }
  return n >= 2
    ? { met: true, message: `Asked for a short paragraph — got ${n} sentences.` }
    : { met: false, message: "Asked for a paragraph — got a single sentence." };
}

export function isTwoKindsComplete(sortCorrect: boolean, settingsTried: readonly string[]): boolean {
  return sortCorrect && new Set(settingsTried).size >= 3;
}
