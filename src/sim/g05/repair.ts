/**
 * g05-e4 The Repair Workshop — Atlas says "Done!". Inspect the diff, delegate review, rewind.
 */

export interface Hunk {
  id: string;
  file: string;
  lines: { kind: "add" | "del" | "ctx"; text: string }[];
  problem: boolean;
  explanation: string;
}

export const HUNKS: Hunk[] = [
  {
    id: "export",
    file: "src/export/invoice.ts",
    lines: [
      { kind: "add", text: "export function exportInvoices(month: string) {" },
      { kind: "add", text: "  return toCsv(invoicesFor(month));" },
      { kind: "add", text: "}" },
    ],
    problem: false,
    explanation: "The requested feature. Looks right.",
  },
  {
    id: "config",
    file: "config/production.env",
    lines: [
      { kind: "ctx", text: "DATABASE_POOL=20" },
      { kind: "del", text: "BACKUP_ENABLED=true" },
    ],
    problem: true,
    explanation: "An unrequested change: nightly backups switched off in production. Nothing in the task asked for this.",
  },
  {
    id: "test",
    file: "tests/invoice.test.ts",
    lines: [
      { kind: "del", text: "it('totals match the ledger', () => {" },
      { kind: "add", text: "it.skip('totals match the ledger', () => {" },
    ],
    problem: true,
    explanation: "A test was skipped rather than fixed. “All tests pass” now means less than it says.",
  },
];

export const REVIEW_FINDINGS = [
  "config/production.env: removes BACKUP_ENABLED — unrelated to the task and high risk.",
  "tests/invoice.test.ts: a ledger test is now skipped; the totals are unverified.",
  "src/export/invoice.ts: implementation matches the request.",
];

export function judgeFlags(flagged: readonly string[]) {
  const problems = HUNKS.filter((h) => h.problem).map((h) => h.id);
  const found = problems.filter((p) => flagged.includes(p));
  const falseFlags = flagged.filter((f) => !problems.includes(f));
  return { found: found.length, total: problems.length, falseFlags, allFound: found.length === problems.length && falseFlags.length === 0 };
}

/** Rewinding restores files to their state before Atlas's change. Only unwanted changes should be rewound. */
export function rewind(target: string): { ok: boolean; message: string } {
  if (target === "config") return { ok: true, message: "config/production.env restored: BACKUP_ENABLED=true is back." };
  if (target === "export") return { ok: false, message: "That rewinds the feature you asked for. Rewind the unwanted change instead." };
  return { ok: false, message: "Unknown change." };
}

export type Tool = "subagent" | "skill" | "mcp" | "hook";
export const TOOLS: Record<Tool, string> = {
  subagent: "Subagent",
  skill: "Skill",
  mcp: "MCP server",
  hook: "Hook",
};

export const SITUATIONS: { id: string; text: string; answer: Tool; why: string }[] = [
  { id: "s1", text: "Get a second opinion on the diff from a reviewer with a fresh, separate context.", answer: "subagent", why: "Subagents work in isolated context windows — ideal for independent review." },
  { id: "s2", text: "Teach Atlas Nova's step-by-step procedure for writing release notes, used whenever relevant.", answer: "skill", why: "Skills package reusable instructions that load when a task matches." },
  { id: "s3", text: "Let Atlas read tickets from the company's issue tracker.", answer: "mcp", why: "MCP connects Claude Code to external tools and data." },
  { id: "s4", text: "Guarantee that nothing ever edits config/production.env without a block.", answer: "hook", why: "Hooks run deterministically on events — they don't rely on the model choosing to comply." },
];

export function judgeSituations(answers: Readonly<Record<string, Tool | undefined>>) {
  const results = SITUATIONS.map((s) => ({ id: s.id, answered: !!answers[s.id], correct: answers[s.id] === s.answer }));
  return { results, allAnswered: results.every((r) => r.answered), allCorrect: results.every((r) => r.correct) };
}
