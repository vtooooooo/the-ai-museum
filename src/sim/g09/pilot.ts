/**
 * g09-e2 Design the Pilot — configuration determines a 30-day activation timeline.
 * The 15-developer cohort is course guidance, presented as context, not a universal rule.
 */

export type Ownership = "owners" | "volunteers";
export type Scope = "one" | "three";
export type Duration = "30" | "14" | "open";
export type Threshold = "measurable" | "vague";

export interface PilotConfig {
  cohort: number;
  ownership: Ownership;
  scope: Scope;
  duration: Duration;
  baseline: boolean;
  threshold: Threshold;
  assessmentDate: boolean;
  accessApproved: boolean;
}

export const DEFAULT_CONFIG: PilotConfig = {
  cohort: 8,
  ownership: "volunteers",
  scope: "three",
  duration: "open",
  baseline: false,
  threshold: "vague",
  assessmentDate: false,
  accessApproved: false,
};

export const COURSE_COHORT_GUIDANCE = 15;

export type PhaseId = "pre" | "week1" | "weeks23" | "week4" | "day30";

export const PHASES: Array<{ id: PhaseId; label: string; objective: string }> = [
  { id: "pre", label: "Pre-kickoff", objective: "Qualify the use case, select developers, capture baselines" },
  { id: "week1", label: "Week 1", objective: "Onboarding, training and supervised usage" },
  { id: "weeks23", label: "Weeks 2–3", objective: "Increase autonomy, monitor adoption, identify champions" },
  { id: "week4", label: "Week 4", objective: "Evaluate metrics and prepare the handoff" },
  { id: "day30", label: "Day 30", objective: "Live demonstration, ROI presentation, renewal discussion" },
];

export type Severity = "good" | "expected" | "warn" | "bad";

export interface TimelineEvent {
  phase: PhaseId;
  severity: Severity;
  text: string;
}

export interface HealthCheck {
  id: string;
  label: string;
  ok: boolean;
}

export function healthChecks(c: PilotConfig): HealthCheck[] {
  return [
    { id: "cohort", label: `Cohort large enough to see a signal (course guidance: ${COURSE_COHORT_GUIDANCE}+)`, ok: c.cohort >= COURSE_COHORT_GUIDANCE },
    { id: "ownership", label: "Participants own the target use case", ok: c.ownership === "owners" },
    { id: "scope", label: "Scope focused on one use case", ok: c.scope === "one" },
    { id: "duration", label: "Fixed duration", ok: c.duration === "30" },
    { id: "baseline", label: "Baseline metrics captured before kickoff", ok: c.baseline },
    { id: "threshold", label: "Measurable success threshold", ok: c.threshold === "measurable" },
    { id: "assessment", label: "Assessment dates agreed in advance", ok: c.assessmentDate },
    { id: "access", label: "Access and approvals in place before day 1", ok: c.accessApproved },
  ];
}

export function simulate(c: PilotConfig): TimelineEvent[] {
  const ev: TimelineEvent[] = [];
  ev.push(
    c.baseline
      ? { phase: "pre", severity: "good", text: "Baselines captured: cycle time 6.1 days, 14 escaped defects per month (fictional)." }
      : { phase: "pre", severity: "bad", text: "Kickoff without baselines — there will be nothing to compare against." },
  );
  if (c.ownership === "volunteers")
    ev.push({ phase: "pre", severity: "bad", text: "Volunteers from across Nova don't own the target work — their usage won't reflect it." });
  if (!c.accessApproved) ev.push({ phase: "week1", severity: "bad", text: "Week 1 lost waiting for licences and security approval." });
  ev.push({ phase: "week1", severity: "expected", text: "Expected: productivity dips while people learn, in supervised mode." });
  if (c.cohort < COURSE_COHORT_GUIDANCE)
    ev.push({ phase: "weeks23", severity: "warn", text: `Only ${c.cohort} participants: too few to separate signal from noise, and no obvious champion emerges.` });
  if (c.scope === "three") ev.push({ phase: "weeks23", severity: "bad", text: "Effort spread across three use cases; none gets deep enough to show structural gains." });
  if (healthChecks(c).filter((h) => h.id !== "duration" && h.id !== "threshold" && h.id !== "assessment").every((h) => h.ok))
    ev.push({ phase: "weeks23", severity: "good", text: "Developers move from supervised use to delegating whole tasks. Two champions emerge." });
  else ev.push({ phase: "weeks23", severity: "warn", text: "Adoption plateaus — people stay in supervised mode without coaching." });
  if (c.duration === "open") ev.push({ phase: "week4", severity: "bad", text: "No end date: the pilot drifts and evaluation keeps slipping." });
  if (c.duration === "14") ev.push({ phase: "week4", severity: "bad", text: "The pilot ended in week 2 — before the productivity dip had time to recover." });
  if (!c.assessmentDate) ev.push({ phase: "week4", severity: "warn", text: "No assessment date in diaries; stakeholders aren't ready to review." });
  if (c.threshold === "vague") ev.push({ phase: "day30", severity: "bad", text: "“People like it” — no agreed definition of success, so no decision." });
  const healthy = healthChecks(c).every((h) => h.ok);
  ev.push(
    healthy
      ? { phase: "day30", severity: "good", text: "Live demo + ROI presentation against baseline: cycle time 6.1 → 4.0 days (fictional). Renewal discussion opens." }
      : { phase: "day30", severity: "warn", text: "Day 30 arrives with a story but not a case." },
  );
  return ev;
}

export function isHealthy(c: PilotConfig): boolean {
  return simulate(c).every((e) => e.severity !== "bad" && e.severity !== "warn");
}
