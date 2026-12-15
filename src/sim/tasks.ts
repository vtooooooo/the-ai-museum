/** Start Work / Fix a Problem — a real (tiny) task manager, the requests that shape it, and a bug to fix. */
import { fmtTime } from "./text";
import { hasAny, norm } from "./text";

export type Priority = "high" | "normal" | "low";

export interface Task {
  id: number;
  title: string;
  done: boolean;
  due?: string;
  priority?: Priority;
}

export interface AppConfig {
  deadlines: boolean;
  priorities: boolean;
  colours: boolean;
  sortByDue: boolean;
  counter: boolean;
}

export const NO_FEATURES: AppConfig = { deadlines: false, priorities: false, colours: false, sortByDue: false, counter: false };

export const FEATURE_LABELS: Record<keyof AppConfig, string> = {
  deadlines: "Deadlines",
  priorities: "Priorities",
  colours: "Colour by priority",
  sortByDue: "Sort by deadline",
  counter: "Tasks-left counter",
};

const FEATURE_WORDS: Record<keyof AppConfig, readonly string[]> = {
  deadlines: ["deadline", "due", "due date", "dates", "date"],
  priorities: ["priority", "priorities", "important", "urgent", "prioritise", "prioritize"],
  colours: ["colour", "color", "colours", "colors", "colourful", "colorful", "highlight"],
  sortByDue: ["sort", "order by", "sorted"],
  counter: ["count", "counter", "how many", "progress", "tasks left"],
};

const UNSUPPORTED: readonly string[] = ["remind", "reminder", "notification", "notify", "alarm", "sync", "share", "login", "log in", "account", "voice", "email", "calendar", "ai", "chat", "dark mode", "upload", "photo", "map", "music"];
const APP_WORDS: readonly string[] = ["to-do", "todo", "to do", "task", "tasks", "checklist", "list", "app", "tracker", "planner"];

export interface Understood {
  features: (keyof AppConfig)[];
  unsupported: string[];
}

export function readRequest(text: string): Understood {
  const t = norm(text);
  const features = (Object.keys(FEATURE_WORDS) as (keyof AppConfig)[]).filter((k) => hasAny(t, FEATURE_WORDS[k]));
  if (features.includes("colours") && !features.includes("priorities")) features.push("priorities");
  if (features.includes("sortByDue") && !features.includes("deadlines")) features.push("deadlines");
  const unsupported = UNSUPPORTED.filter((w) => hasAny(t, [w]));
  return { features, unsupported };
}

export function wantsApp(text: string): boolean {
  return hasAny(text, APP_WORDS);
}

/** Today's plan becomes the app's first tasks. */
export function tasksFromDay(workStart: number, dinner?: string): Task[] {
  return [
    { id: 1, title: `Start work at ${fmtTime(workStart)}`, done: false, due: fmtTime(workStart) },
    { id: 2, title: "Leave for home", done: false, due: "5:30 PM" },
    { id: 3, title: "Pick up groceries", done: false, due: "6:00 PM" },
    { id: 4, title: dinner ? `Cook ${dinner}` : "Cook dinner", done: false, due: "7:00 PM" },
    { id: 5, title: "Game night", done: false, due: "8:30 PM" },
  ];
}

export function nextId(tasks: Task[]): number {
  return tasks.reduce((m, t) => Math.max(m, t.id), 0) + 1;
}

/** Turning a feature on keeps every task; new fields get sensible defaults. */
export function applyFeatures(tasks: Task[], cfg: AppConfig): Task[] {
  return tasks.map((t) => ({
    ...t,
    ...(cfg.priorities && !t.priority ? { priority: (t.id === 1 ? "high" : "normal") as Priority } : {}),
  }));
}

const DUE_ORDER = (d?: string) => {
  if (!d) return 9999;
  const m = d.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/);
  if (!m) return 9998;
  return ((parseInt(m[1]!, 10) % 12) + (m[3] === "PM" ? 12 : 0)) * 60 + parseInt(m[2]!, 10);
};

export function visibleTasks(tasks: Task[], cfg: AppConfig): Task[] {
  return cfg.sortByDue ? [...tasks].sort((a, b) => DUE_ORDER(a.due) - DUE_ORDER(b.due)) : tasks;
}

/* ---------------- Saving, loading, and the bug ---------------- */

/**
 * The app stores tasks as text and reads them back on refresh.
 * With the bug, `save` forgets the "done" field — so completed tasks come back after a refresh.
 */
export function save(tasks: Task[], buggy: boolean): string {
  return JSON.stringify(tasks.map((t) => (buggy ? { id: t.id, title: t.title, due: t.due, priority: t.priority } : t)));
}

export function load(saved: string): Task[] {
  try {
    const raw = JSON.parse(saved) as Partial<Task>[];
    return raw.map((t, i) => ({
      id: typeof t.id === "number" ? t.id : i + 1,
      title: String(t.title ?? ""),
      done: t.done === true,
      ...(t.due ? { due: t.due } : {}),
      ...(t.priority ? { priority: t.priority } : {}),
    }));
  } catch {
    return [];
  }
}

export function refresh(tasks: Task[], buggy: boolean): Task[] {
  return load(save(tasks, buggy));
}

/** The regression check: a finished task must stay finished after saving and loading. */
export function regressionCheck(buggy: boolean): { pass: boolean; detail: string } {
  const sample: Task[] = [{ id: 1, title: "Test task", done: true }];
  const after = refresh(sample, buggy);
  const pass = after[0]?.done === true;
  return { pass, detail: pass ? "Finished tasks stay finished after a refresh." : "Caught it: a finished task came back after a refresh." };
}

/** What the assistant needs to hear to investigate. */
export function readBugReport(text: string): { ok: boolean; reply: string } {
  const t = norm(text);
  const aboutDone = hasAny(t, ["done", "complete", "completed", "finished", "ticked", "tick", "checked", "crossed off"]);
  const aboutReturn = hasAny(t, ["back", "return", "returns", "come back", "reappear", "reappears", "undone", "unticked", "refresh", "reload", "reset", "lost", "disappear", "again"]);
  if (aboutDone && aboutReturn) return { ok: true, reply: "Thanks — I'll reproduce it: tick a task, refresh, and see if it comes back." };
  if (aboutDone || aboutReturn) return { ok: false, reply: "Almost — what happens to the task, and when? For example: “Finished tasks come back after I refresh.”" };
  return { ok: false, reply: "I'm not sure what's wrong yet. Describe what you did and what happened — for example “Finished tasks come back after I refresh.”" };
}
