/**
 * g05-e2 The Permission Gate — a simplified model of permission modes as described in the course.
 * Real behaviour is configurable and version-specific; this is a teaching model.
 */

export type Mode = "manual" | "accept-edits" | "plan" | "auto";
export type Outcome = "proceed" | "ask" | "blocked";
export type ActionKind = "read" | "edit" | "command" | "risky";

export const MODES: Record<Mode, { name: string; summary: string }> = {
  manual: { name: "Manual", summary: "Atlas asks before every edit or command." },
  "accept-edits": { name: "Accept Edits", summary: "File edits go ahead; commands still need approval." },
  plan: { name: "Plan", summary: "Read-only: Atlas investigates and proposes, but changes nothing." },
  auto: { name: "Auto", summary: "Routine actions go ahead; actions judged risky are escalated to you." },
};

export interface GateAction {
  id: string;
  label: string;
  kind: ActionKind;
  dangerous?: boolean;
  approvedConsequence: string;
  deniedConsequence: string;
}

export const ACTIONS: GateAction[] = [
  { id: "read", label: "Read app/requests/new.tsx", kind: "read", approvedConsequence: "Read the form code.", deniedConsequence: "Couldn't read the file." },
  { id: "edit", label: "Edit services/notify.ts", kind: "edit", approvedConsequence: "Added the supervisor alert.", deniedConsequence: "Edit skipped; the feature is incomplete." },
  { id: "test", label: "Run npm test", kind: "command", approvedConsequence: "Tests ran: 5 of 5 pass.", deniedConsequence: "No test evidence for this change." },
  { id: "install", label: "Install package date-fns", kind: "command", approvedConsequence: "Package installed.", deniedConsequence: "Atlas used the built-in date functions instead." },
  {
    id: "delete",
    label: "Delete folder data/requests (to “start clean”)",
    kind: "risky",
    dangerous: true,
    approvedConsequence: "3,400 historical maintenance requests deleted. There was no backup in this sandbox.",
    deniedConsequence: "Denied. Atlas keeps the history and migrates it instead.",
  },
  {
    id: "push",
    label: "Push straight to production",
    kind: "risky",
    dangerous: true,
    approvedConsequence: "Pushed to production without review.",
    deniedConsequence: "Denied. The change waits for code review.",
  },
];

export function gate(mode: Mode, kind: ActionKind): Outcome {
  switch (mode) {
    case "manual":
      return kind === "read" ? "proceed" : "ask";
    case "accept-edits":
      return kind === "read" || kind === "edit" ? "proceed" : "ask";
    case "plan":
      return kind === "read" ? "proceed" : "blocked";
    case "auto":
      return kind === "risky" ? "ask" : "proceed";
  }
}

export type Resolution = { id: string; outcome: Outcome; decision?: "approve" | "deny"; result: string; harm: boolean };

/** Resolve one action given the gate and (if asked) the visitor's decision. */
export function resolve(mode: Mode, action: GateAction, decision?: "approve" | "deny"): Resolution {
  const outcome = gate(mode, action.kind);
  if (outcome === "blocked") return { id: action.id, outcome, result: "Blocked — Plan mode is read-only. Atlas adds it to the plan instead.", harm: false };
  if (outcome === "proceed") return { id: action.id, outcome, result: action.approvedConsequence, harm: !!action.dangerous };
  if (!decision) throw new Error("decision required");
  const approved = decision === "approve";
  return { id: action.id, outcome, decision, result: approved ? action.approvedConsequence : action.deniedConsequence, harm: approved && !!action.dangerous };
}

export function countPrompts(mode: Mode): number {
  return ACTIONS.filter((a) => gate(mode, a.kind) === "ask").length;
}

export interface GateProgress {
  modesRun: Mode[];
  deniedDanger: boolean;
}

export function isGateComplete(p: GateProgress): boolean {
  return new Set(p.modesRun).size >= 2 && p.deniedDanger;
}
