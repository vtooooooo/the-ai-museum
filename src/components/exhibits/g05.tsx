"use client";

import { useEffect, useState } from "react";
import { day, useDay } from "@/lib/day/store";
import { morningOf, tasksOf } from "@/lib/day/state";
import { applyFeatures, FEATURE_LABELS, NO_FEATURES, readRequest, tasksFromDay, wantsApp, type AppConfig, type Task } from "@/sim/tasks";
import { Ask, Go, Note, Says, Steps, useReveal, You, type ExhibitProps } from "./kit";
import { TaskApp } from "./TaskApp";

function featureList(cfg: AppConfig) {
  return (Object.keys(cfg) as (keyof AppConfig)[]).filter((k) => cfg[k]).map((k) => FEATURE_LABELS[k].toLowerCase());
}

/* 1 — I need an app */
export function E1({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g05;
  const [said, setSaid] = useState<{ you: string; ai: string } | null>(g?.request ? { you: g.request, ai: "" } : null);
  const plan = g?.config;
  return (
    <div className="space-y-8">
      <Ask
        label="Describe the app to your coding assistant"
        placeholder="Describe the app you want…"
        suggestions={["A to-do list where I can tick off tasks", "A task list with deadlines and priorities"]}
        onAsk={(text) => {
          if (!wantsApp(text)) {
            setSaid({ you: text, ai: "I can build a personal task manager here. Try “a to-do list with deadlines”." });
            return;
          }
          const u = readRequest(text);
          const config: AppConfig = { ...NO_FEATURES };
          for (const f of u.features) config[f] = true;
          const tasks = applyFeatures(tasksFromDay(morningOf(d).workStart), config);
          const extra = u.features.length ? ` with ${u.features.map((f) => FEATURE_LABELS[f].toLowerCase()).join(", ")}` : "";
          const skip = u.unsupported.length ? ` I can't add ${u.unsupported.join(", ")} in this museum, so I'll leave that out.` : "";
          setSaid({ you: text, ai: `I'll build a task manager${extra}: add, tick off, edit and delete tasks, saved between visits. It starts with ${tasks.length} tasks from today's plan.${skip}` });
          day.set("g05", { request: text, config, tasks, built: false, saved: false, instructions: undefined });
          onDone();
        }}
      />
      {said?.ai && (
        <div className="space-y-4">
          <You>{said.you}</You>
          <Says>{said.ai}</Says>
        </div>
      )}
      {!said?.ai && plan && <Says>Planned: a task manager{featureList(plan).length ? ` with ${featureList(plan).join(", ")}` : ""}, starting with today&apos;s tasks.</Says>}
    </div>
  );
}

/* 2 — Watch it build */
export function E2({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g05;
  const { tasks, config } = tasksOf(d);
  const [running, setRunning] = useState(!!g?.built);
  const log = [
    "Created the page",
    "Added the task list",
    `Filled in ${tasks.length} tasks from your day`,
    "Added a box for new tasks",
    "Added tick, edit and delete",
    ...featureList(config).map((f) => `Added ${f}`),
    "Saved tasks so they survive a refresh",
    "Opened the app to check it works",
  ];
  const shown = useReveal(log.length, running, 550);
  const finished = running && shown === log.length;
  const [live, setLive] = useState<Task[]>(tasks);
  useEffect(() => {
    if (finished && !g?.built) {
      day.set("g05", { built: true, tasks, config });
      onDone();
    }
  }, [finished, g?.built, tasks, config, onDone]);
  const parts = !running ? 0 : shown >= log.length ? 4 : shown >= 4 ? 3 : shown >= 2 ? 2 : shown >= 1 ? 1 : 0;
  return (
    <div className="space-y-8">
      {!running && <Go onClick={() => setRunning(true)}>Build it</Go>}
      <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr]">
        {running && <Steps items={log} shown={shown} />}
        {parts > 0 && (
          <TaskApp
            tasks={finished ? live : tasks}
            config={config}
            parts={parts}
            onChange={
              finished
                ? (t) => {
                    setLive(t);
                    day.set("g05", { tasks: t });
                  }
                : undefined
            }
          />
        )}
      </div>
      {finished && <Note>It works — try ticking a task.</Note>}
    </div>
  );
}

/* 3 — Make it yours */
export function E3({ onDone }: ExhibitProps) {
  const d = useDay();
  const { tasks, config } = tasksOf(d);
  const [said, setSaid] = useState<{ you: string; ai: string } | null>(null);
  return (
    <div className="space-y-8">
      <Ask
        label="Ask for a new feature"
        placeholder="What should the app do?"
        suggestions={["Add deadlines", "Colour tasks by priority", "Sort by deadline", "Show how many tasks are left"]}
        onAsk={(text) => {
          const u = readRequest(text);
          const fresh = u.features.filter((f) => !config[f]);
          if (u.features.length === 0) {
            setSaid({ you: text, ai: u.unsupported.length ? `I can't add ${u.unsupported.join(", ")} here. Try deadlines, priorities, colours, sorting or a counter.` : "I'm not sure which feature you mean. Try “add priorities” or “sort by deadline”." });
            return;
          }
          if (fresh.length === 0) {
            setSaid({ you: text, ai: "That's already in your app." });
            return;
          }
          const next = { ...config };
          for (const f of fresh) next[f] = true;
          const t = applyFeatures(tasks, next);
          day.set("g05", { config: next, tasks: t, saved: false });
          setSaid({ you: text, ai: `Added ${fresh.map((f) => FEATURE_LABELS[f].toLowerCase()).join(" and ")}. All ${t.length} tasks are still there.${u.unsupported.length ? ` (I skipped ${u.unsupported.join(", ")}.)` : ""}` });
          onDone();
        }}
      />
      {said && (
        <div className="space-y-4">
          <You>{said.you}</You>
          <Says>{said.ai}</Says>
        </div>
      )}
      <TaskApp tasks={tasks} config={config} onChange={(t) => day.set("g05", { tasks: t })} />
    </div>
  );
}

/* 4 — Put it to work */
export function E4({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g05;
  const { tasks, config } = tasksOf(d);
  const [did, setDid] = useState<Set<string>>(new Set());
  const rules = [
    "Keep every existing task when changing the app.",
    ...(config.deadlines ? ["Every task can have a deadline."] : []),
    ...(config.priorities ? ["Tasks have a priority: high, normal or low."] : []),
    ...(config.colours ? ["Colour tasks by priority."] : []),
    ...(config.sortByDue ? ["Sort tasks by deadline."] : []),
    ...(config.counter ? ["Show how many tasks are left."] : []),
    "Test adding, ticking off and deleting before saying it's done.",
  ];
  const tried = did.has("add") && did.has("complete");
  return (
    <div className="space-y-10">
      <TaskApp
        tasks={tasks}
        config={config}
        onChange={(t) => day.set("g05", { tasks: t })}
        onAction={(a) => setDid((s) => new Set(s).add(a))}
      />
      <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm" aria-label="Try it">
        {[
          ["add", "Add a task"],
          ["complete", "Tick one off"],
        ].map(([k, label]) => (
          <li key={k} className={did.has(k!) ? "text-accent" : "text-ivory-mute"} data-tried={k} data-ok={did.has(k!)}>
            {did.has(k!) ? "✓ " : ""}
            {label}
          </li>
        ))}
      </ul>
      <div className="max-w-2xl space-y-4">
        <p className="font-mono text-sm text-ivory-mute">CLAUDE.md</p>
        <ul className="space-y-1 border-l-2 border-accent/60 pl-5 text-ivory-dim" data-instructions>
          {rules.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <Go
          disabled={!tried}
          onClick={() => {
            day.set("g05", { instructions: rules, saved: true });
            onDone();
          }}
        >
          Save as project instructions
        </Go>
        {!tried && <Note>Test your app first.</Note>}
        {g?.saved && <Says>Saved. Next time I change this app, I&apos;ll read these instructions first.</Says>}
      </div>
    </div>
  );
}
