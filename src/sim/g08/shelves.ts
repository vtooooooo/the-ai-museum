/**
 * g08-e2 The Knowledge Shelves — progressive disclosure inside a Skill.
 * Token figures are illustrative.
 */

export type ShelfId = "skill" | "references" | "scripts" | "assets";

export const SHELVES: Record<ShelfId, { name: string; path: string; hint: string }> = {
  skill: { name: "SKILL.md", path: "SKILL.md", hint: "Essential instructions, loaded when the skill is used" },
  references: { name: "References", path: "references/", hint: "Detailed material, read only when needed" },
  scripts: { name: "Scripts", path: "scripts/", hint: "Code that runs — only its output enters context" },
  assets: { name: "Assets", path: "assets/", hint: "Templates and files used in the output" },
};

export interface Volume {
  id: string;
  title: string;
  shelf: ShelfId;
  /** Lines this item adds if written into SKILL.md. */
  lines: number;
  /** Tokens if read into context. */
  tokens: number;
  /** Tokens of output when executed (scripts only). */
  outputTokens?: number;
}

export const VOLUMES: Volume[] = [
  { id: "steps", title: "The six report steps", shelf: "skill", lines: 30, tokens: 450 },
  { id: "when", title: "When to use (and not use) this skill", shelf: "skill", lines: 12, tokens: 180 },
  { id: "rag", title: "RAG threshold rules (2 pages)", shelf: "references", lines: 80, tokens: 1_200 },
  { id: "glossary", title: "Supplier code glossary (40 pages)", shelf: "references", lines: 900, tokens: 14_000 },
  { id: "fetch", title: "fetch_late_deliveries.py", shelf: "scripts", lines: 140, tokens: 1_800, outputTokens: 150 },
  { id: "validate", title: "validate_report.py", shelf: "scripts", lines: 90, tokens: 1_100, outputTokens: 60 },
  { id: "template", title: "report_template.xlsx", shelf: "assets", lines: 0, tokens: 2_500 },
  { id: "logo", title: "nova_logo.png", shelf: "assets", lines: 0, tokens: 900 },
];

export const VOLUME_BY_ID = Object.fromEntries(VOLUMES.map((v) => [v.id, v])) as Record<string, Volume>;

export const BASE_LINES = 20; // frontmatter + headings
export const LINE_GUIDANCE = 500;
export const METADATA_TOKENS = 100;

export type Placement = Readonly<Record<string, ShelfId | undefined>>;

export function skillLines(p: Placement): number {
  return BASE_LINES + VOLUMES.filter((v) => p[v.id] === "skill").reduce((s, v) => s + v.lines, 0);
}

export function shelvingVerdict(p: Placement) {
  const results = VOLUMES.map((v) => ({ id: v.id, placed: p[v.id] !== undefined, correct: p[v.id] === v.shelf }));
  return { results, allPlaced: results.every((r) => r.placed), allCorrect: results.every((r) => r.correct) };
}

export type RequestId = "report" | "glossary";

export const REQUESTS: Record<RequestId, { text: string; needs: string[]; runs: string[] }> = {
  report: { text: "Build March's supplier report.", needs: ["rag", "template"], runs: ["fetch", "validate"] },
  glossary: { text: "What does supplier code KX-7 mean?", needs: ["glossary"], runs: [] },
};

export interface LoadLine {
  id: string;
  title: string;
  tokens: number;
  how: "always" | "read" | "executed" | "used";
}

/**
 * What enters context for a request. Anything placed in SKILL.md loads in full every time the
 * skill is used; other material loads only if the request needs it; scripts contribute output only.
 */
export function loadFor(p: Placement, request: RequestId): { lines: LoadLine[]; total: number; everything: number } {
  const req = REQUESTS[request];
  const lines: LoadLine[] = [{ id: "meta", title: "Skill name + description", tokens: METADATA_TOKENS, how: "always" }];
  for (const v of VOLUMES) {
    const shelf = p[v.id];
    if (shelf === "skill") lines.push({ id: v.id, title: v.title, tokens: v.tokens, how: "always" });
    else if (shelf === "scripts" && req.runs.includes(v.id))
      lines.push({ id: v.id, title: `${v.title} (output)`, tokens: v.outputTokens ?? v.tokens, how: "executed" });
    else if (shelf === "assets" && req.needs.includes(v.id)) lines.push({ id: v.id, title: v.title, tokens: 0, how: "used" });
    else if (shelf === "references" && req.needs.includes(v.id)) lines.push({ id: v.id, title: v.title, tokens: v.tokens, how: "read" });
    else if (shelf !== undefined && (req.needs.includes(v.id) || req.runs.includes(v.id))) {
      // Misshelved but needed: it is still found, at full cost (scripts read as text instead of run).
      lines.push({ id: v.id, title: v.title, tokens: v.tokens, how: "read" });
    }
  }
  const total = lines.reduce((s, l) => s + l.tokens, 0);
  const everything = METADATA_TOKENS + VOLUMES.reduce((s, v) => s + v.tokens, 0);
  return { lines, total, everything };
}

export function isShelvesComplete(p: Placement, requestsRunCorrectly: readonly RequestId[]): boolean {
  return shelvingVerdict(p).allCorrect && new Set(requestsRunCorrectly).size === 2;
}
