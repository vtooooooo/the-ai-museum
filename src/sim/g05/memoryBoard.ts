/**
 * g05-e3 The Engineering Memory Board — CLAUDE.md as a pinned board + session context management.
 */

export interface Note {
  id: string;
  text: string;
  good: boolean;
  lines: number;
  why: string;
}

export const NOTES: Note[] = [
  { id: "tests", text: "Run `npm test` before every commit.", good: true, lines: 1, why: "A command Atlas can follow and you can verify." },
  { id: "strict", text: "TypeScript strict mode; never use `any`.", good: true, lines: 1, why: "A specific coding standard." },
  { id: "arch", text: "Architecture: Next.js app in /app, API routes in /app/api, data in Postgres.", good: true, lines: 3, why: "Saves re-exploring the codebase every session." },
  { id: "safety", text: "Safety-critical machine requests must always notify the shift supervisor.", good: true, lines: 1, why: "A project rule that matters every time." },
  { id: "commits", text: "Commit messages: imperative mood, include the ticket ID.", good: true, lines: 1, why: "A team preference, stated precisely." },
  { id: "vague", text: "Write good, clean code.", good: false, lines: 1, why: "Too vague to follow or check. Say what “good” means." },
  { id: "log", text: "Paste of last Tuesday's 2,000-line error log.", good: false, lines: 2000, why: "Noise. It fills context in every session and is out of date tomorrow." },
  { id: "weather", text: "The weather was lovely at the project kickoff.", good: false, lines: 1, why: "Irrelevant to how Atlas should work." },
];

export function boardStatus(pinned: readonly string[]) {
  const set = new Set(pinned);
  const goodPinned = NOTES.filter((n) => n.good && set.has(n.id)).length;
  const badPinned = NOTES.filter((n) => !n.good && set.has(n.id)).map((n) => n.id);
  const lines = NOTES.filter((n) => set.has(n.id)).reduce((s, n) => s + n.lines, 0);
  return { goodPinned, badPinned, lines, clean: goodPinned >= 4 && badPinned.length === 0 };
}

/** Session model: context usage in percent of the window. CLAUDE.md always loads at the start. */
export interface Session {
  used: number;
  /** What the conversation still remembers in detail. */
  remembers: string[];
  compacted: boolean;
  cleared: boolean;
}

export const BOARD_COST = 4; // % of context the pinned board uses
export const WORK_STEPS = [
  "Explored the request form",
  "Discussed the photo upload limits",
  "Agreed the notification wording",
  "Debugged the timestamp bug",
  "Reviewed the supervisor rota format",
];

export function startSession(): Session {
  return { used: 30, remembers: [], compacted: false, cleared: false };
}

export function work(s: Session): Session {
  const next = WORK_STEPS[s.remembers.length];
  if (!next) return { ...s, used: Math.min(100, s.used + 14) };
  return { ...s, used: Math.min(100, s.used + 14), remembers: [...s.remembers, next] };
}

export type CompactFocus = "none" | "notifications";

export function compact(s: Session, focus: CompactFocus): Session {
  const keep = focus === "notifications" ? s.remembers.filter((r) => /notification|supervisor/i.test(r)) : [];
  const summary = focus === "notifications" ? "Summary (focused on notifications)" : "Summary (general)";
  return { used: 18, remembers: [summary, ...keep], compacted: true, cleared: s.cleared };
}

export function clear(s: Session): Session {
  return { used: BOARD_COST, remembers: [], compacted: s.compacted, cleared: true };
}

export function contextLevel(used: number): "ok" | "warn" | "full" {
  if (used >= 95) return "full";
  if (used >= 75) return "warn";
  return "ok";
}

export function isBoardComplete(boardClean: boolean, s: Session): boolean {
  return boardClean && s.compacted && s.cleared;
}
