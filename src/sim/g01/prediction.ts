/**
 * g01-e1 The Prediction Machine — an illustrative next-token tree.
 * Probabilities are invented for teaching and labelled as such in the UI.
 * Real models choose among tens of thousands of tokens; this tree offers a few.
 */

export interface TokenNode {
  token: string;
  /** Illustrative probability given the path so far (siblings sum to ≤ 1). */
  p: number;
  children?: TokenNode[];
  /** Shown when a complete sentence ends on this token. */
  note?: string;
}

export const PROMPT = "Our new conveyor line is";

export const TREE: TokenNode[] = [
  {
    token: "faster",
    p: 0.38,
    children: [
      {
        token: "than",
        p: 0.71,
        children: [
          { token: "the old one.", p: 0.62 },
          { token: "any line in Europe.", p: 0.29, note: "Fluent and confident — but nothing in the process checked whether it's true." },
          { token: "expected.", p: 0.09 },
        ],
      },
      {
        token: "and",
        p: 0.29,
        children: [
          { token: "quieter.", p: 0.55 },
          { token: "safer.", p: 0.45 },
        ],
      },
    ],
  },
  {
    token: "ready",
    p: 0.27,
    children: [
      {
        token: "for",
        p: 0.68,
        children: [
          { token: "testing.", p: 0.57 },
          { token: "launch on Monday.", p: 0.43, note: "A specific day appeared from nowhere. Plausible, unsupported." },
        ],
      },
      {
        token: "to",
        p: 0.32,
        children: [
          { token: "run.", p: 0.6 },
          { token: "ship.", p: 0.4 },
        ],
      },
    ],
  },
  {
    token: "delayed",
    p: 0.21,
    children: [
      {
        token: "by",
        p: 0.58,
        children: [
          { token: "two weeks.", p: 0.66, note: "A precise number from patterns, not from Nova's schedule." },
          { token: "supplier issues.", p: 0.34 },
        ],
      },
      {
        token: "until",
        p: 0.42,
        children: [
          { token: "spring.", p: 0.52 },
          { token: "further notice.", p: 0.48 },
        ],
      },
    ],
  },
  {
    token: "purple",
    p: 0.02,
    children: [
      {
        token: "and",
        p: 0.5,
        children: [{ token: "humming.", p: 1, note: "Unlikely words can still be chosen. Systems usually favour likely ones — which is exactly why fluent text feels trustworthy." }],
      },
    ],
  },
];

/** Options available after the given path, or null if the sentence is complete. */
export function optionsAt(path: readonly string[]): TokenNode[] | null {
  let level: TokenNode[] | undefined = TREE;
  for (const token of path) {
    const node: TokenNode | undefined = level?.find((n) => n.token === token);
    if (!node) throw new Error(`Unknown token "${token}" for path ${path.join(" ")}`);
    level = node.children;
  }
  return level && level.length > 0 ? level : null;
}

export function nodeAt(path: readonly string[]): TokenNode | null {
  let level: TokenNode[] | undefined = TREE;
  let node: TokenNode | undefined;
  for (const token of path) {
    node = level?.find((n) => n.token === token);
    if (!node) return null;
    level = node.children;
  }
  return node ?? null;
}

export function isComplete(path: readonly string[]): boolean {
  return path.length > 0 && optionsAt(path) === null;
}

export function sentenceOf(path: readonly string[]): string {
  return [PROMPT, ...path].join(" ");
}

/** Product of step probabilities: how likely this whole path was (illustrative). */
export function pathProbability(path: readonly string[]): number {
  let level: TokenNode[] | undefined = TREE;
  let p = 1;
  for (const token of path) {
    const node: TokenNode | undefined = level?.find((n) => n.token === token);
    if (!node) return 0;
    p *= node.p;
    level = node.children;
  }
  return p;
}

/** The path you get by always taking the most likely option (greedy decoding). */
export function greedyPath(): string[] {
  const path: string[] = [];
  let level: TokenNode[] | undefined = TREE;
  while (level && level.length > 0) {
    const best: TokenNode = level.reduce((a, b) => (b.p > a.p ? b : a));
    path.push(best.token);
    level = best.children;
  }
  return path;
}

export type TrainingStage = "pretrained" | "fine-tuned";

export const TRAINING_PROMPT = "How do I restart the line sensor?";

export const TRAINING_OUTPUTS: Record<TrainingStage, { label: string; text: string; explanation: string }> = {
  pretrained: {
    label: "After pretraining only",
    text:
      "How do I restart the line sensor? How do I reset the PLC after a fault? Line sensor keeps tripping — posted by user_8812 · 14 replies · Sort by: newest…",
    explanation:
      "A pretrained model has learned the patterns of huge amounts of text. Asked a question, it continues the text the way documents on the internet often do — here, like a forum page.",
  },
  "fine-tuned": {
    label: "After fine-tuning",
    text:
      "Here's a safe way to restart it: 1) Stop the line and lock out power. 2) Hold the sensor's reset button for five seconds. 3) Restore power and watch for a steady green light. If it still trips, contact maintenance.",
    explanation:
      "Fine-tuning shapes the same knowledge into an assistant: it answers the question, follows instructions and prioritises safety. (The steps here are fictional.)",
  },
};

export interface PredictionProgress {
  sentences: string[];
  stagesViewed: TrainingStage[];
}

export function isPredictionComplete(p: PredictionProgress): boolean {
  return new Set(p.sentences).size >= 2 && p.stagesViewed.includes("pretrained") && p.stagesViewed.includes("fine-tuned");
}
