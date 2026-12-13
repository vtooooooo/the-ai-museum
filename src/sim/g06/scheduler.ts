/**
 * g06-e3 The Automation Scheduler — when and where work starts.
 */

export type Mechanism = "scheduled" | "headless" | "github" | "worktrees" | "sdk";

export const MECHANISMS: Record<Mechanism, { name: string; short: string }> = {
  scheduled: { name: "Scheduled task", short: "Runs on a schedule in the cloud" },
  headless: { name: "Headless run (-p)", short: "Non-interactive, structured output for pipelines" },
  github: { name: "GitHub event", short: "Triggered by pull requests or issues" },
  worktrees: { name: "Parallel worktrees", short: "Isolated copies for simultaneous work" },
  sdk: { name: "Agent SDK", short: "The agent loop embedded in your own app" },
};

export interface Job {
  id: string;
  text: string;
  answer: Mechanism;
  /** Timeline: day index 0–6 and hour for each start; duration in hours. */
  runs: { day: number; hour: number; hours: number }[];
  trigger: string;
}

export const JOBS: Job[] = [
  { id: "deps", text: "Every night at 02:00, check dependencies for security updates and open a report.", answer: "scheduled", runs: [0, 1, 2, 3, 4, 5, 6].map((d) => ({ day: d, hour: 2, hours: 1 })), trigger: "Clock: 02:00 daily" },
  { id: "ci", text: "Inside the CI pipeline, review each build and emit JSON for the quality dashboard.", answer: "headless", runs: [0, 1, 2, 3, 4].map((d) => ({ day: d, hour: 11 + (d % 3) * 2, hours: 1 })), trigger: "Pipeline step on every build" },
  { id: "pr", text: "Whenever a pull request is opened, review it and comment.", answer: "github", runs: [{ day: 0, hour: 10, hours: 1 }, { day: 2, hour: 15, hours: 1 }, { day: 3, hour: 9, hours: 1 }], trigger: "pull_request opened" },
  { id: "parallel", text: "Build the mobile form and the supervisor dashboard at the same time without the changes colliding.", answer: "worktrees", runs: [{ day: 1, hour: 9, hours: 8 }, { day: 1, hour: 9, hours: 8 }], trigger: "Two sessions, two isolated copies" },
  { id: "app", text: "Nova's maintenance app triages each new ticket using the agent loop inside the product.", answer: "sdk", runs: [0, 1, 2, 3, 4].flatMap((d) => [{ day: d, hour: 8, hours: 1 }, { day: d, hour: 14, hours: 1 }]), trigger: "Your code calls the agent" },
];

export function judgeJobs(answers: Readonly<Record<string, Mechanism | undefined>>) {
  const results = JOBS.map((j) => ({ id: j.id, answered: !!answers[j.id], correct: answers[j.id] === j.answer }));
  return { results, allAnswered: results.every((r) => r.answered), allCorrect: results.every((r) => r.correct), correctCount: results.filter((r) => r.correct).length };
}

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Total runs in the simulated week. */
export function runsInWeek(): number {
  return JOBS.reduce((s, j) => s + j.runs.length, 0);
}
