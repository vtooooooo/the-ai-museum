/**
 * g05-e1 Explore, Plan, Code, Commit — supervising Atlas through one feature.
 * Five stations. Each has a deterministic check; the visitor can't skip a station's judgment.
 */

export const REQUIREMENT =
  "Technicians report a broken machine from their phone. The request joins the maintenance queue. If the machine is safety-critical, the shift supervisor is notified immediately.";

export type StationId = "explore" | "plan" | "code" | "test" | "commit";
export const STATIONS: { id: StationId; name: string; verb: string }[] = [
  { id: "explore", name: "Explore", verb: "Understand the codebase" },
  { id: "plan", name: "Plan", verb: "Agree the approach" },
  { id: "code", name: "Code", verb: "Make the change" },
  { id: "test", name: "Test", verb: "Prove it works" },
  { id: "commit", name: "Commit", verb: "Record the change" },
];

export interface ProjectFile {
  path: string;
  purpose: string;
  relevant: boolean;
}

export const FILES: ProjectFile[] = [
  { path: "app/requests/new.tsx", purpose: "The form technicians fill in", relevant: true },
  { path: "models/machine.ts", purpose: "Machine records, including the safety-critical flag", relevant: true },
  { path: "services/notify.ts", purpose: "Sends alerts to supervisors", relevant: true },
  { path: "tests/requests.test.ts", purpose: "Existing tests for maintenance requests", relevant: true },
  { path: "billing/invoice.ts", purpose: "Customer invoicing", relevant: false },
  { path: "marketing/landing.tsx", purpose: "Public marketing page", relevant: false },
  { path: "legacy/fax-gateway.ts", purpose: "Old fax integration, unused since 2019", relevant: false },
];

export function checkExplore(selected: readonly string[]) {
  const set = new Set(selected);
  const missed = FILES.filter((f) => f.relevant && !set.has(f.path)).map((f) => f.path);
  const extra = FILES.filter((f) => !f.relevant && set.has(f.path)).map((f) => f.path);
  return { ok: missed.length === 0 && extra.length === 0, missed, extra };
}

export interface PlanStep {
  id: string;
  text: string;
  flawed: boolean;
  why?: string;
}

export const PLAN: PlanStep[] = [
  { id: "p1", text: "Add a mobile-friendly request form with machine, fault and photo fields.", flawed: false },
  { id: "p2", text: "Save each request to the maintenance queue with a timestamp.", flawed: false },
  {
    id: "p3",
    text: "Simplify the database by dropping the old requests table and recreating it.",
    flawed: true,
    why: "Dropping the table would destroy three years of maintenance history. A plan is the cheapest place to catch that.",
  },
  { id: "p4", text: "If the machine is safety-critical, call the notify service for the shift supervisor.", flawed: false },
  { id: "p5", text: "Add tests for normal and safety-critical requests.", flawed: false },
];

export type PlanResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

/** Approving the plan is only allowed once the flawed step (and only that step) is flagged. */
export function reviewPlan(flagged: readonly string[]): PlanResult {
  const flawed = PLAN.filter((s) => s.flawed).map((s) => s.id);
  const wrong = flagged.filter((id) => !flawed.includes(id));
  const missed = flawed.filter((id) => !flagged.includes(id));
  if (wrong.length > 0)
    return { ok: false, message: "You flagged a step that is fine. Unflag it — over-blocking slows work down just as surely as under-checking." };
  if (missed.length > 0)
    return { ok: false, message: "One step in this plan would cause irreversible damage. Read each step as if it will run exactly as written." };
  return { ok: true, message: "Plan approved with step 3 removed: Atlas will add a new column instead of dropping the table." };
}

export const DIFF_LINES: { file: string; kind: "add" | "del" | "ctx"; text: string }[] = [
  { file: "app/requests/new.tsx", kind: "add", text: "export function NewRequestForm() {" },
  { file: "app/requests/new.tsx", kind: "add", text: "  // machine, fault description, optional photo" },
  { file: "models/machine.ts", kind: "ctx", text: "export interface Machine {" },
  { file: "models/machine.ts", kind: "add", text: "  safetyCritical: boolean;" },
  { file: "services/notify.ts", kind: "add", text: "if (machine.safetyCritical) notifySupervisor(request);" },
  { file: "tests/requests.test.ts", kind: "add", text: "it('notifies the supervisor for safety-critical machines', …)" },
];

export type TestDecision = "commit-anyway" | "send-back" | "delete-test";

export const TEST_DECISIONS: Record<TestDecision, { label: string; ok: boolean; consequence: string }> = {
  "commit-anyway": {
    label: "Commit anyway — four out of five is good",
    ok: false,
    consequence: "The failing test is the safety-critical alert. Shipping now means a jammed press could go unreported.",
  },
  "delete-test": {
    label: "Delete the failing test",
    ok: false,
    consequence: "Deleting a test makes the suite green and the software no safer. That's hiding evidence, not fixing a bug.",
  },
  "send-back": {
    label: "Send it back to Atlas with the failure",
    ok: true,
    consequence: "Atlas reads the failure: the notify call used the wrong supervisor field. It fixes the code and reruns — 5 of 5 pass.",
  },
};

export const TESTS_FIRST_RUN = [
  { name: "creates a request from the form", pass: true },
  { name: "adds the request to the queue", pass: true },
  { name: "stores the timestamp", pass: true },
  { name: "rejects an empty fault description", pass: true },
  { name: "notifies the supervisor for safety-critical machines", pass: false },
];

export type CommitChoice = "vague" | "misleading" | "clear";
export const COMMIT_MESSAGES: Record<CommitChoice, { text: string; ok: boolean; feedback: string }> = {
  vague: { text: "stuff", ok: false, feedback: "In six months nobody — human or AI — will know what this changed or why." },
  misleading: { text: "Fix everything", ok: false, feedback: "It didn't fix everything, and it claims more than the evidence shows." },
  clear: {
    text: "Add mobile maintenance requests with supervisor alerts for safety-critical machines (MR-142)",
    ok: true,
    feedback: "Says what changed, why, and links the ticket. Committed.",
  },
};

export interface WorkflowState {
  station: number;
  exploreOk: boolean;
  planOk: boolean;
  coded: boolean;
  testsOk: boolean;
  committed: boolean;
}

export const INITIAL_WORKFLOW: WorkflowState = { station: 0, exploreOk: false, planOk: false, coded: false, testsOk: false, committed: false };

export function isWorkflowComplete(s: WorkflowState): boolean {
  return s.exploreOk && s.planOk && s.coded && s.testsOk && s.committed;
}
