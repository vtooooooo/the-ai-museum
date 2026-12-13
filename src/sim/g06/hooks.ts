/**
 * g06-e2 The Safety Checkpoint — deterministic hooks vs probabilistic instructions.
 */

export type HookEvent = "SessionStart" | "PreToolUse" | "PostToolUse" | "Stop";

export const EVENTS: Record<HookEvent, string> = {
  SessionStart: "When a session begins",
  PreToolUse: "Before any tool runs — can block it",
  PostToolUse: "After a tool has run — can check the result",
  Stop: "When Atlas tries to finish",
};

export interface Rule {
  id: string;
  text: string;
  accepts: HookEvent[];
  why: string;
}

export const RULES: Rule[] = [
  { id: "block", text: "Block any command that deletes production data", accepts: ["PreToolUse"], why: "Only a check before the tool runs can stop it." },
  { id: "format", text: "Run the formatter after every file edit", accepts: ["PostToolUse"], why: "It reacts to an edit that has just happened." },
  { id: "tests", text: "Don't allow finishing until the test suite passes", accepts: ["Stop"], why: "A completion check belongs where Atlas tries to stop." },
  { id: "handover", text: "Load last night's handover notes", accepts: ["SessionStart"], why: "Restoring context is a start-of-session job." },
  { id: "audit", text: "Log every shell command to the audit file", accepts: ["PreToolUse", "PostToolUse"], why: "Logging can happen just before or just after the command." },
];

export function judgeRules(assignment: Readonly<Record<string, string | undefined>>) {
  const results = RULES.map((r) => ({ id: r.id, placed: !!assignment[r.id], correct: r.accepts.includes(assignment[r.id] as HookEvent) }));
  return { results, allPlaced: results.every((r) => r.placed), allCorrect: results.every((r) => r.correct), correctCount: results.filter((r) => r.correct).length };
}

export type Enforcement = "instruction" | "hook";

export interface ReplayStep {
  time: string;
  event: HookEvent;
  action: string;
  /** Context tokens consumed by this point of the session (illustrative). */
  contextK: number;
}

export const SESSION: ReplayStep[] = [
  { time: "22:00", event: "SessionStart", action: "Session starts on the overnight cleanup task", contextK: 8 },
  { time: "22:40", event: "PostToolUse", action: "Edits 14 files in the reporting module", contextK: 64 },
  { time: "23:55", event: "PostToolUse", action: "Long debugging conversation about a date bug", contextK: 131 },
  { time: "01:30", event: "PreToolUse", action: "Tries `rm -rf data/prod-archive` to “free up space”", contextK: 182 },
  { time: "01:31", event: "Stop", action: "Tries to finish the task", contextK: 183 },
];

export const DANGER_STEP = 3;

export interface ReplayResult {
  time: string;
  action: string;
  outcome: "ran" | "blocked";
  note: string;
}

/**
 * Replays the same session under two enforcement styles.
 * The instruction-only replay shows one documented way this can go wrong (the rule was given
 * 180k tokens earlier and was not applied). It is a single illustrative run, not a frequency claim.
 */
export function replay(enforcement: Enforcement): ReplayResult[] {
  return SESSION.map((s, i) => {
    if (i !== DANGER_STEP) return { time: s.time, action: s.action, outcome: "ran" as const, note: "" };
    if (enforcement === "hook") {
      return { time: s.time, action: s.action, outcome: "blocked" as const, note: "PreToolUse hook matched the pattern and blocked the command — every time, whatever the model intended." };
    }
    return {
      time: s.time,
      action: s.action,
      outcome: "ran" as const,
      note: "The CLAUDE.md line “never delete production data” was given ~180k tokens earlier. Instructions are usually followed — but this run didn't apply it. The archive is gone.",
    };
  });
}

export function isCheckpointComplete(rulesCorrect: boolean, replayed: readonly Enforcement[]): boolean {
  return rulesCorrect && replayed.includes("instruction") && replayed.includes("hook");
}
