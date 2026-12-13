/** g04-e4 The Managed Agent Station — four components, a scripted event stream, platform relations. */

export type ComponentId = "agent" | "environment" | "session" | "events";

export const COMPONENTS: Record<ComponentId, { name: string; is: string; here: string }> = {
  agent: { name: "Agent", is: "The definition: model, instructions and the tools it may use.", here: "Atlas, told to re-prioritise last quarter's 1,800 tickets using the new severity rules." },
  environment: { name: "Environment", is: "Where it runs: the workspace, files and tool access it is given.", here: "A sandbox with read access to the ticket archive and a controlled write path to production." },
  session: { name: "Session", is: "One run of the agent, holding its state from start to finish.", here: "Session 7 (fictional) — started 09:00, survives retries and pauses." },
  events: { name: "Events", is: "The live stream of what happens: progress, tool calls, errors, requests.", here: "What you watch below — so a long job is never a black box." },
};

export const COMPONENT_ORDER: ComponentId[] = ["agent", "environment", "session", "events"];

export type EventKind = "status" | "tool" | "progress" | "error" | "retry" | "permission" | "evaluation" | "done";

export interface StationEvent {
  kind: EventKind;
  text: string;
}

export type PermissionChoice = "approve" | "deny";

export const BEFORE_PERMISSION: StationEvent[] = [
  { kind: "status", text: "Session started. Agent loaded into its environment." },
  { kind: "tool", text: "Tool call: read ticket archive (1,800 tickets)." },
  { kind: "progress", text: "Progress 30% — 540 tickets re-scored." },
  { kind: "error", text: "Ticket archive timed out." },
  { kind: "retry", text: "Automatic retry succeeded. No action needed from you." },
  { kind: "progress", text: "Progress 60% — 1,080 tickets re-scored." },
];

export const PERMISSION_REQUEST: StationEvent = {
  kind: "permission",
  text: "Permission requested: update 42 ticket priorities in the production system.",
};

export const AFTER_PERMISSION: Record<PermissionChoice, StationEvent[]> = {
  approve: [
    { kind: "tool", text: "Approved by you. Writing 42 priority changes to production." },
    { kind: "progress", text: "Progress 90% — all tickets re-scored." },
    { kind: "evaluation", text: "Reviewer agent checks a sample of 200: 2 tickets misclassified. Atlas corrects them." },
    { kind: "done", text: "Session complete. 1,800 tickets re-scored, 42 production changes, 2 corrections." },
  ],
  deny: [
    { kind: "status", text: "Denied by you. Changes saved as a proposal for review instead of written to production." },
    { kind: "progress", text: "Progress 90% — all tickets re-scored." },
    { kind: "evaluation", text: "Reviewer agent checks a sample of 200: 2 tickets misclassified. Atlas corrects them in the proposal." },
    { kind: "done", text: "Session complete. 1,800 tickets re-scored; 42 changes await human review." },
  ],
};

export function streamFor(cursor: number, choice: PermissionChoice | null): StationEvent[] {
  const head = [...BEFORE_PERMISSION, PERMISSION_REQUEST];
  if (cursor <= head.length) return head.slice(0, cursor);
  if (!choice) return head;
  return [...head, ...AFTER_PERMISSION[choice].slice(0, cursor - head.length)];
}

/** Total length of the stream once the permission request is answered. */
export const STREAM_LENGTH = BEFORE_PERMISSION.length + 1 + AFTER_PERMISSION.approve.length;
export const PERMISSION_INDEX = BEFORE_PERMISSION.length + 1;

export type PlatformPiece = "apis" | "mcp" | "skills" | "claudeCode";

export const PIECES: Record<PlatformPiece, string> = {
  apis: "Platform APIs",
  mcp: "MCP",
  skills: "Skills",
  claudeCode: "Claude Code",
};

export const RELATIONS: Array<{ id: string; text: string; answer: PlatformPiece }> = [
  { id: "r1", text: "Connects Atlas to Nova's ticket system through a standard, instead of a custom integration each time.", answer: "mcp" },
  { id: "r2", text: "Packages Nova's severity rules once, so any agent can apply them consistently.", answer: "skills" },
  { id: "r3", text: "An agent that writes, runs, tests and fixes the code for the new severity rules.", answer: "claudeCode" },
  { id: "r4", text: "What Nova's own software calls to start and manage the agent.", answer: "apis" },
];

export function relationsMatched(a: Readonly<Record<string, PlatformPiece | undefined>>): boolean {
  return RELATIONS.every((r) => a[r.id] === r.answer);
}

export function isStationComplete(explored: readonly ComponentId[], cursor: number, choice: PermissionChoice | null, matched: boolean): boolean {
  return COMPONENT_ORDER.every((c) => explored.includes(c)) && choice !== null && cursor >= STREAM_LENGTH && matched;
}
