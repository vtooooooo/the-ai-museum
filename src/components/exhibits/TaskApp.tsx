"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { nextId, visibleTasks, type AppConfig, type Priority, type Task } from "@/sim/tasks";
import { Icon } from "@/components/ui/Icon";

const PRIORITIES: Priority[] = ["high", "normal", "low"];
const P_LABEL: Record<Priority, string> = { high: "High", normal: "Normal", low: "Low" };
const P_BORDER: Record<Priority, string> = { high: "border-l-accent", normal: "border-l-ivory-mute/60", low: "border-l-line" };
const DUES = ["9:00 AM", "12:00 PM", "3:00 PM", "5:30 PM", "6:00 PM", "7:00 PM", "8:30 PM", "10:00 PM"];

/** A real little task manager. `parts` lets the build animation reveal it piece by piece. */
export function TaskApp({
  tasks,
  config,
  onChange,
  parts = 4,
  onAction,
  title = "My tasks",
}: {
  tasks: Task[];
  config: AppConfig;
  onChange?: (t: Task[]) => void;
  parts?: number;
  onAction?: (a: "add" | "complete" | "edit" | "delete" | "priority") => void;
  title?: string;
}) {
  const [text, setText] = useState("");
  const [due, setDue] = useState(DUES[3]!);
  const [prio, setPrio] = useState<Priority>("normal");
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const live = !!onChange && parts >= 4;
  const update = (t: Task[], a: Parameters<NonNullable<typeof onAction>>[0]) => {
    onChange?.(t);
    onAction?.(a);
  };
  const left = tasks.filter((t) => !t.done).length;
  return (
    <section aria-label="Task manager app" className="max-w-xl rounded-[18px] border border-line bg-ink-900/70 p-5 sm:p-6" data-task-app>
      {parts >= 1 && (
        <header className="flex items-baseline justify-between">
          <h2 className="font-display text-2xl text-ivory">{title}</h2>
          {config.counter && parts >= 4 && (
            <span className="font-mono text-xs text-ivory-mute" data-counter>
              {left} left
            </span>
          )}
        </header>
      )}
      {parts >= 2 && (
        <ul className="mt-4 space-y-1" data-task-list>
          {visibleTasks(tasks, config).map((t) => (
            <li key={t.id} className={cn("flex items-center gap-3 rounded-[10px] py-1.5 pr-1", config.colours && t.priority ? `border-l-4 pl-2 ${P_BORDER[t.priority]}` : "pl-1")} data-task={t.id} data-done={t.done}>
              <button
                type="button"
                role="checkbox"
                aria-checked={t.done}
                aria-label={`Done: ${t.title}`}
                disabled={!live}
                onClick={() => update(tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)), "complete")}
                className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full border", t.done ? "border-accent bg-accent text-ink-950" : "border-ivory-mute")}
              >
                {t.done && <Icon name="check" size={14} />}
              </button>
              {editing === t.id ? (
                <form
                  className="flex-1"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (draft.trim()) update(tasks.map((x) => (x.id === t.id ? { ...x, title: draft.trim() } : x)), "edit");
                    setEditing(null);
                  }}
                >
                  <label className="sr-only" htmlFor={`edit-${t.id}`}>
                    Edit task
                  </label>
                  <input id={`edit-${t.id}`} autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} onBlur={() => setEditing(null)} className="w-full rounded-md border border-accent bg-ink-950 px-2 py-1 text-ivory" />
                </form>
              ) : (
                <button
                  type="button"
                  disabled={!live}
                  onClick={() => {
                    setEditing(t.id);
                    setDraft(t.title);
                  }}
                  className={cn("flex-1 text-left", t.done ? "text-ivory-mute line-through" : "text-ivory")}
                  aria-label={live ? `Edit ${t.title}` : undefined}
                >
                  {t.title}
                </button>
              )}
              {config.deadlines && t.due && <span className="font-mono text-xs text-ivory-mute">{t.due}</span>}
              {config.priorities && t.priority && (
                <button
                  type="button"
                  disabled={!live}
                  aria-label={`Priority ${P_LABEL[t.priority]} for ${t.title}. Change`}
                  onClick={() => update(tasks.map((x) => (x.id === t.id ? { ...x, priority: PRIORITIES[(PRIORITIES.indexOf(t.priority!) + 1) % 3] } : x)), "priority")}
                  className="rounded-full px-2 py-0.5 text-xs text-ivory-dim hover:bg-ivory/[0.06]"
                  data-priority={t.priority}
                >
                  {P_LABEL[t.priority]}
                </button>
              )}
              {live && (
                <button type="button" aria-label={`Delete ${t.title}`} onClick={() => update(tasks.filter((x) => x.id !== t.id), "delete")} className="flex h-8 w-8 items-center justify-center rounded-full text-ivory-mute hover:bg-ivory/[0.06] hover:text-ivory">
                  <Icon name="cross" size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {parts >= 3 && (
        <form
          className="mt-4 flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!live || !text.trim()) return;
            update([...tasks, { id: nextId(tasks), title: text.trim(), done: false, ...(config.deadlines ? { due } : {}), ...(config.priorities ? { priority: prio } : {}) }], "add");
            setText("");
          }}
        >
          <label className="sr-only" htmlFor="new-task">
            New task
          </label>
          <input id="new-task" value={text} disabled={!live} onChange={(e) => setText(e.target.value)} placeholder="New task…" className="min-h-10 min-w-40 flex-1 rounded-full border border-line bg-ink-950 px-4 text-ivory placeholder:text-ivory-mute focus:border-accent" />
          {config.deadlines && (
            <select aria-label="Deadline" value={due} disabled={!live} onChange={(e) => setDue(e.target.value)} className="min-h-10 rounded-full border border-line bg-ink-950 px-3 text-sm text-ivory">
              {DUES.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          )}
          {config.priorities && (
            <select aria-label="Priority" value={prio} disabled={!live} onChange={(e) => setPrio(e.target.value as Priority)} className="min-h-10 rounded-full border border-line bg-ink-950 px-3 text-sm text-ivory">
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {P_LABEL[p]}
                </option>
              ))}
            </select>
          )}
          <button type="submit" disabled={!live || !text.trim()} className="min-h-10 rounded-full bg-accent px-4 text-sm font-medium text-ink-950 disabled:bg-ink-700 disabled:text-ivory-mute">
            Add
          </button>
        </form>
      )}
    </section>
  );
}
