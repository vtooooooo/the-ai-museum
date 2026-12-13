/**
 * g09-e1 Find the Opportunity — qualify six candidate use cases (fictional).
 * Qualified = structural gain AND strong on volume, complexity, measurability and readiness.
 */

export type Criterion = "volume" | "complexity" | "measurability" | "readiness";
export type Gain = "marginal" | "structural";

export const CRITERIA: Record<Criterion, string> = {
  volume: "Volume",
  complexity: "Complexity",
  measurability: "Measurability",
  readiness: "Developer readiness",
};

export interface Fact {
  text: string;
  strong: boolean;
}

export interface UseCase {
  id: string;
  title: string;
  pitch: string;
  pattern: string | null;
  gain: Gain;
  facts: Record<Criterion, Fact>;
}

export const USE_CASES: UseCase[] = [
  {
    id: "cobol",
    title: "Modernise the legacy inventory system",
    pitch: "Rewrite 400,000 lines of 1990s code into a maintainable modern service.",
    pattern: "Code modernisation",
    gain: "structural",
    facts: {
      volume: { text: "400k lines across 1,200 modules", strong: true },
      complexity: { text: "Business rules buried in decades-old code", strong: true },
      measurability: { text: "Modules migrated per week, defect rate and cycle time already tracked", strong: true },
      readiness: { text: "18 developers own the system and asked for help", strong: true },
    },
  },
  {
    id: "tests",
    title: "Lift test coverage on the payments service",
    pitch: "Take coverage from 30% to 80% before next year's audit.",
    pattern: "Test coverage",
    gain: "structural",
    facts: {
      volume: { text: "~2,400 untested functions", strong: true },
      complexity: { text: "Edge cases around currencies and refunds", strong: true },
      measurability: { text: "Coverage % and escaped defects measured every build", strong: true },
      readiness: { text: "16-person payments team owns it; audit deadline creates urgency", strong: true },
    },
  },
  {
    id: "docs",
    title: "Document 200 undocumented internal APIs",
    pitch: "Generate reference docs for every internal API.",
    pattern: "Documentation",
    gain: "structural",
    facts: {
      volume: { text: "200 APIs, none documented", strong: true },
      complexity: { text: "Moderate — APIs are small and consistent", strong: true },
      measurability: { text: "Docs coverage is countable", strong: true },
      readiness: { text: "No owning team; three volunteers 'when they have time'", strong: false },
    },
  },
  {
    id: "portal",
    title: "Build a customer self-service portal",
    pitch: "A new feature letting customers order spare parts online.",
    pattern: "New feature development",
    gain: "structural",
    facts: {
      volume: { text: "A large new product surface", strong: true },
      complexity: { text: "Integrates ordering, stock and billing", strong: true },
      measurability: { text: "No baseline: nothing like it exists to compare against yet", strong: false },
      readiness: { text: "Team of 6 still debating the specification", strong: false },
    },
  },
  {
    id: "autocomplete",
    title: "AI autocomplete for everyone's email",
    pitch: "Help staff write emails a little faster.",
    pattern: null,
    gain: "marginal",
    facts: {
      volume: { text: "Thousands of emails a day", strong: true },
      complexity: { text: "Low — short routine messages", strong: false },
      measurability: { text: "Seconds saved per email are hard to attribute", strong: false },
      readiness: { text: "Everyone, so no one in particular", strong: false },
    },
  },
  {
    id: "chatbot",
    title: "A chatbot that answers anything for anyone",
    pitch: "One assistant for every department and every question.",
    pattern: null,
    gain: "marginal",
    facts: {
      volume: { text: "Unknown — 'everything'", strong: false },
      complexity: { text: "Undefined scope", strong: false },
      measurability: { text: "No agreed success measure", strong: false },
      readiness: { text: "No owner", strong: false },
    },
  },
];

export const USE_CASE_BY_ID = Object.fromEntries(USE_CASES.map((u) => [u.id, u])) as Record<string, UseCase>;

export function isQualified(id: string): boolean {
  const u = USE_CASE_BY_ID[id];
  if (!u) return false;
  return u.gain === "structural" && Object.values(u.facts).every((f) => f.strong);
}

export function weakCriteria(id: string): Criterion[] {
  const u = USE_CASE_BY_ID[id];
  if (!u) return [];
  return (Object.keys(u.facts) as Criterion[]).filter((c) => !u.facts[c].strong);
}

export function judgeGains(a: Readonly<Record<string, Gain | undefined>>) {
  const results = USE_CASES.map((u) => ({ id: u.id, answered: a[u.id] !== undefined, correct: a[u.id] === u.gain }));
  return { results, allAnswered: results.every((r) => r.answered), allCorrect: results.every((r) => r.correct), correctCount: results.filter((r) => r.correct).length };
}

export function isOpportunityComplete(gainsCorrect: boolean, pilot: string | null): boolean {
  return gainsCorrect && pilot !== null && isQualified(pilot);
}
