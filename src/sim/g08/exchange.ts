/**
 * g08-e3 The Expertise Exchange — where skills live, which wins, and what subagents inherit.
 * Priority order is as described in the course materials (verify against current docs).
 */

export type Level = "personal" | "project" | "enterprise" | "plugin";

export const LEVELS: Record<Level, { name: string; where: string }> = {
  personal: { name: "Personal", where: "Your own skills folder — follows you across projects" },
  project: { name: "Project", where: "Committed to the repository — shared with the team via Git" },
  enterprise: { name: "Enterprise", where: "Managed settings — organisation-wide standards" },
  plugin: { name: "Plugin", where: "Installed package — namespaced, e.g. pdf-tools:extract" },
};

export interface SkillCard {
  id: string;
  title: string;
  detail: string;
  level: Level;
  why: string;
}

export const SKILLS: SkillCard[] = [
  { id: "tone", title: "Maya's email tone", detail: "How Maya likes her supplier emails worded", level: "personal", why: "Only Maya needs it, in every project she works on." },
  { id: "formats", title: "Ops report formats", detail: "Used by everyone working in the ops-dashboard repo", level: "project", why: "It belongs with the code it describes and is shared through Git." },
  { id: "data", title: "Data-handling standard", detail: "Compliance rules every Nova team must follow", level: "enterprise", why: "Organisation-wide standards are distributed through managed settings." },
  { id: "pdf", title: "PDF extraction toolkit", detail: "A community package of skills for reading PDFs", level: "plugin", why: "Plugins distribute skills to a wider community, under their own namespace." },
];

export function judgePlacement(a: Readonly<Record<string, Level | undefined>>) {
  const results = SKILLS.map((s) => ({ id: s.id, answered: a[s.id] !== undefined, correct: a[s.id] === s.level }));
  return { results, allAnswered: results.every((r) => r.answered), allCorrect: results.every((r) => r.correct) };
}

/** Same skill name defined in several places. Course order: Enterprise → Personal → Project. */
export const PRIORITY: Level[] = ["enterprise", "personal", "project"];

export const CONFLICT_VERSIONS: Array<{ level: Level; label: string; says: string }> = [
  { level: "enterprise", label: "supplier-report (enterprise)", says: "Mask supplier bank details in every report." },
  { level: "personal", label: "supplier-report (Maya, personal)", says: "Use my favourite chart colours." },
  { level: "project", label: "supplier-report (ops repo)", says: "Save the report to /reports/monthly." },
  { level: "plugin", label: "acme-tools:supplier-report (plugin)", says: "A generic supplier report from a plugin." },
];

export function winner(defined: readonly Level[]): Level | null {
  return PRIORITY.find((l) => defined.includes(l)) ?? null;
}

export type ToolConfig = "allowed" | "none" | "disallowed";

export const TOOL_CONFIGS: Record<ToolConfig, { label: string; frontmatter: string }> = {
  allowed: { label: "Pre-approve the script", frontmatter: "allowed-tools: Read, Bash(python scripts/*)" },
  none: { label: "No tool settings", frontmatter: "# no allowed-tools / disallowed-tools" },
  disallowed: { label: "Block Bash", frontmatter: "disallowed-tools: Bash" },
};

export interface SubagentRun {
  ok: boolean;
  steps: string[];
  verdict: string;
}

/** A fresh reviewer subagent checks the report. */
export function runReviewer(preload: boolean, tools: ToolConfig): SubagentRun {
  const steps = ["Reviewer subagent starts in a fresh, isolated context."];
  if (!preload) {
    steps.push("It has never seen the supplier-report skill — the one Maya activated earlier lives in her session only.");
    return { ok: false, steps, verdict: "The review ignores Nova's RAG thresholds: fresh contexts don't inherit activated skills. Preload the skill in the subagent's configuration." };
  }
  steps.push("supplier-report skill preloaded from the subagent's configuration.");
  if (tools === "disallowed") {
    steps.push("Tries to run scripts/validate_report.py — blocked: Bash is disallowed for this skill.");
    return { ok: false, steps, verdict: "The skill knows what to do but isn't permitted to run its own validation script." };
  }
  if (tools === "none") {
    steps.push("Asks for permission to run scripts/validate_report.py… and waits. Nobody is watching this overnight run.");
    return { ok: false, steps, verdict: "Not wrong, but stuck: without pre-approval the reviewer pauses for a human every time." };
  }
  steps.push("Runs scripts/validate_report.py (pre-approved) — 2 amber rows mis-coloured, fixed.");
  steps.push("Returns a short review to the main session.");
  return { ok: true, steps, verdict: "Review complete with Nova's rules applied and the script run within its approved tools." };
}

export interface ExchangeProgress {
  placementCorrect: boolean;
  conflictAnswer: Level | null;
  reviewerSucceeded: boolean;
}

export function isExchangeComplete(p: ExchangeProgress): boolean {
  return p.placementCorrect && p.conflictAnswer === winner(["enterprise", "personal", "project"]) && p.reviewerSucceeded;
}
