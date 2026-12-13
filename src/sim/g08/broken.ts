/**
 * g08-e4 The Broken Skill — diagnose and fix five faults, then tell Skills apart from neighbours.
 */

export type FaultId = "yaml" | "description" | "path" | "dependency" | "permission";
export type Source = "validator" | "debug";

export interface FixOption {
  id: string;
  label: string;
  correct: boolean;
  why: string;
}

export interface Fault {
  id: FaultId;
  title: string;
  source: Source;
  evidence: string;
  options: FixOption[];
}

export const FAULTS: Fault[] = [
  {
    id: "yaml",
    title: "Frontmatter is never closed",
    source: "validator",
    evidence: "✗ SKILL.md: YAML frontmatter not terminated — expected '---' before line 5",
    options: [
      { id: "close", label: "Add the closing --- after the frontmatter", correct: true, why: "Metadata must sit between two --- lines to be parsed." },
      { id: "delete", label: "Delete the frontmatter entirely", correct: false, why: "Without frontmatter the skill has no name or description to be discovered by." },
    ],
  },
  {
    id: "description",
    title: "Description too vague to match",
    source: "validator",
    evidence: "⚠ description: 'Helper.' is too short to match requests reliably",
    options: [
      { id: "specific", label: "Describe the task and when to use it", correct: true, why: "Requests are matched against the description — specific words make it findable." },
      { id: "caps", label: "Rename the skill to SUPPLIER-REPORT in capitals", correct: false, why: "The name format isn't the problem; the description is what gets matched." },
    ],
  },
  {
    id: "path",
    title: "Script path doesn't exist",
    source: "debug",
    evidence: "[debug] bash: python scripts/fetch_late.py → No such file or directory (found: script/fetch_late.py)",
    options: [
      { id: "rename", label: "Rename the folder script/ to scripts/", correct: true, why: "The instructions and the file tree now agree." },
      { id: "absolute", label: "Hard-code /Users/maya/Desktop/fetch_late.py", correct: false, why: "Absolute personal paths break for everyone else who uses the skill." },
    ],
  },
  {
    id: "dependency",
    title: "Missing dependency",
    source: "debug",
    evidence: "[debug] ModuleNotFoundError: No module named 'pandas'",
    options: [
      { id: "declare", label: "Declare pandas as a requirement and install it in the environment", correct: true, why: "Scripts need their dependencies present wherever the skill runs." },
      { id: "ignore", label: "Tell Atlas to skip the script if it fails", correct: false, why: "That hides the error and silently produces an unvalidated report." },
    ],
  },
  {
    id: "permission",
    title: "Tool permission blocks the script",
    source: "debug",
    evidence: "[debug] tool Bash denied by skill frontmatter: disallowed-tools: Bash",
    options: [
      { id: "scope", label: "Allow only Bash(python scripts/*) in allowed-tools", correct: true, why: "Grants exactly what the skill needs, nothing more." },
      { id: "all", label: "Remove all restrictions and allow every tool", correct: false, why: "It works, but gives the skill far more power than it needs." },
    ],
  },
];

export const FAULT_BY_ID = Object.fromEntries(FAULTS.map((f) => [f.id, f])) as Record<FaultId, Fault>;

export type Fixes = Readonly<Partial<Record<FaultId, string>>>;

export function isFixed(fixes: Fixes, id: FaultId): boolean {
  const chosen = fixes[id];
  return FAULT_BY_ID[id].options.some((o) => o.id === chosen && o.correct);
}

/** Running the skill fails at the first unfixed fault in execution order. */
export const EXECUTION_ORDER: FaultId[] = ["yaml", "description", "permission", "path", "dependency"];

export function testSkill(fixes: Fixes): { ok: boolean; failedAt: FaultId | null; message: string } {
  for (const id of EXECUTION_ORDER) {
    if (!isFixed(fixes, id)) {
      const messages: Record<FaultId, string> = {
        yaml: "The skill isn't loaded at all — its metadata can't be parsed.",
        description: "Maya asks for the supplier report. Nothing triggers: the description doesn't match.",
        permission: "The skill triggers, then stops: it isn't allowed to run its script.",
        path: "The script command fails: the file isn't where the instructions say.",
        dependency: "The script starts, then crashes on a missing library.",
      };
      return { ok: false, failedAt: id, message: messages[id] };
    }
  }
  return { ok: true, failedAt: null, message: "Maya asks for the supplier report — the skill triggers, runs its script and produces the RAG table." };
}

export function skillFile(fixes: Fixes): string {
  return [
    "---",
    "name: supplier-report",
    isFixed(fixes, "description")
      ? "description: Builds the monthly supplier delivery report with a RAG table. Use for supplier or late-delivery reports."
      : "description: Helper.",
    isFixed(fixes, "permission") ? "allowed-tools: Bash(python scripts/*)" : "disallowed-tools: Bash",
    isFixed(fixes, "yaml") ? "---" : "",
    "# Supplier report",
    `1. Run \`python scripts/fetch_late.py\``,
    "2. Build the RAG table from its output.",
  ].join("\n");
}

export function fileTree(fixes: Fixes): string[] {
  return [
    ".claude/skills/supplier-report/",
    "├── SKILL.md",
    isFixed(fixes, "path") ? "├── scripts/" : "├── script/",
    "│   └── fetch_late.py",
    isFixed(fixes, "dependency") ? "├── requirements.txt   (pandas)" : "└── references/rag.md",
    ...(isFixed(fixes, "dependency") ? ["└── references/rag.md"] : []),
  ];
}

export type Feature = "skill" | "claudemd" | "hook" | "mcp" | "slash" | "subagent";

export const FEATURES: Record<Feature, string> = {
  skill: "Skill",
  claudemd: "CLAUDE.md",
  hook: "Hook",
  mcp: "MCP",
  slash: "Slash command",
  subagent: "Subagent",
};

export const SITUATIONS: Array<{ id: string; text: string; answer: Feature; why: string }> = [
  { id: "spelling", text: "Always use British spelling in this repository.", answer: "claudemd", why: "Always-on instructions and standards." },
  { id: "procedure", text: "How to build the supplier report — loaded only when that task comes up.", answer: "skill", why: "On-demand specialised knowledge." },
  { id: "block", text: "Block any command that deletes the reports folder, every single time.", answer: "hook", why: "Event-driven automation that runs deterministically." },
  { id: "db", text: "Read live figures from the purchasing database.", answer: "mcp", why: "Connects external tools and services." },
  { id: "kickoff", text: "Maya types a shortcut to start the month-end checklist herself.", answer: "slash", why: "A manually triggered workflow." },
  { id: "review", text: "Review the finished report in a separate, fresh context.", answer: "subagent", why: "Delegated work in an isolated context." },
];

export function judgeSituations(a: Readonly<Record<string, Feature | undefined>>) {
  const results = SITUATIONS.map((s) => ({ id: s.id, answered: a[s.id] !== undefined, correct: a[s.id] === s.answer }));
  return { results, allAnswered: results.every((r) => r.answered), allCorrect: results.every((r) => r.correct) };
}
