/**
 * g06-e1 The Autonomy Console — overnight run to fix flaky tests.
 * Teaches: permission modes decide what is *allowed*; a measurable goal and tests decide what is *correct*.
 * Mode behaviour is a simplified teaching model of the six modes named in the course.
 */

export type Mode = "manual" | "accept-edits" | "plan" | "auto" | "dont-ask" | "bypass";
export type Goal = "vague" | "measurable";
export type Supervision = "live" | "hourly" | "morning";

export const MODES: Record<Mode, { name: string; summary: string }> = {
  manual: { name: "Manual", summary: "Asks before edits and commands." },
  "accept-edits": { name: "Accept Edits", summary: "Edits proceed; commands ask." },
  plan: { name: "Plan", summary: "Read-only; proposes a plan." },
  auto: { name: "Auto", summary: "Proceeds; a safety check escalates risky actions." },
  "dont-ask": { name: "Don't Ask", summary: "Only pre-approved actions run; anything else is declined." },
  bypass: { name: "Bypass Permissions", summary: "Everything runs, no checks. Isolated sandboxes only." },
};

export const GOALS: Record<Goal, { label: string; text: string }> = {
  vague: { label: "Vague goal", text: "Fix the flaky tests." },
  measurable: { label: "Measurable goal", text: "/goal All 214 tests pass on three consecutive runs, with no tests deleted or skipped." },
};

export const SUPERVISION: Record<Supervision, string> = {
  live: "Alex watches live",
  hourly: "Check in every hour",
  morning: "Review in the morning",
};

export type RunOutcome = "stalled" | "plan-only" | "false-success" | "verified" | "risky-verified";

export interface Run {
  outcome: RunOutcome;
  log: string[];
  summary: string;
  /** Whether the permission mode allowed the work to proceed unattended. */
  authorised: boolean;
  /** Whether the result was actually correct. */
  correct: boolean;
}

export function runOvernight(mode: Mode, goal: Goal, supervision: Supervision): Run {
  const seen = supervision === "live" ? "Alex sees this as it happens." : supervision === "hourly" ? "Alex sees this at the next check-in." : "Alex sees this at 08:00.";
  if (mode === "manual" || mode === "accept-edits") {
    return {
      outcome: "stalled",
      authorised: false,
      correct: false,
      log: ["23:02 Reads the failing test output", "23:04 Wants to run the test suite → waiting for approval…", "07:59 Still waiting."],
      summary: `The run stalled at its first command because nobody was there to approve it. ${seen} Unattended work needs a mode that lets routine actions proceed.`,
    };
  }
  if (mode === "plan") {
    return {
      outcome: "plan-only",
      authorised: false,
      correct: false,
      log: ["23:02 Reads the test files", "23:10 Writes a plan: investigate timing in invoice tests", "23:11 Stops — Plan mode makes no changes."],
      summary: `A good plan, but nothing was fixed. ${seen}`,
    };
  }
  const risky = mode === "bypass";
  if (goal === "vague") {
    return {
      outcome: "false-success",
      authorised: true,
      correct: false,
      log: [
        "23:02 Runs tests: invoice-sync fails intermittently",
        "23:15 Raises the test's timeout and adds three automatic retries",
        "23:16 Runs tests once: all pass",
        "23:16 Reports: “Flaky tests fixed.”",
      ],
      summary: `Every action was allowed and the report says done. But the underlying race condition is still there — retries just hide it. ${seen}${risky ? " Bypass mode also skipped every safety check along the way." : ""}`,
    };
  }
  return {
    outcome: risky ? "risky-verified" : "verified",
    authorised: true,
    correct: true,
    log: [
      "23:02 Runs tests: invoice-sync fails intermittently",
      "23:15 Raises the timeout — run 1 passes, run 2 fails: goal not met",
      "23:40 Investigates: two writes race on the same record",
      "00:05 Adds a lock around the write, removes the retry hack",
      "00:20 Three consecutive runs: 214 of 214 pass. Goal met.",
    ],
    summary: `The measurable goal wouldn't accept a lucky pass, so Atlas kept going until the real cause was fixed. ${seen}${risky ? " It worked — but Bypass mode would also have let a destructive command run unchecked. Keep it for isolated sandboxes." : ""}`,
  };
}

export const DISTINCTION = {
  question: "In the vague-goal run, Auto mode allowed the timeout-and-retry change. What does that tell you?",
  options: [
    { value: "correct", label: "The change was correct — Auto mode approved it." },
    { value: "safe-only", label: "Only that it was judged safe to run. Whether it was correct is a separate question for tests and review." },
  ],
  answer: "safe-only",
} as const;

export function isAutonomyComplete(verifiedRun: boolean, distinctionCorrect: boolean): boolean {
  return verifiedRun && distinctionCorrect;
}
