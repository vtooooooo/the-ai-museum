"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { day, useDay } from "@/lib/day/store";
import { tasksOf, type DayState } from "@/lib/day/state";
import { readBugReport, refresh, regressionCheck, type Task } from "@/sim/tasks";
import { Ask, Chip, Go, Note, Quiet, Says, Steps, useReveal, You, type ExhibitProps } from "./kit";
import { TaskApp } from "./TaskApp";
import { Icon } from "@/components/ui/Icon";

function useApp(d: DayState) {
  const base = tasksOf(d);
  return { tasks: d.g06?.tasks ?? base.tasks, config: base.config, fixed: !!d.g06?.fixed };
}

/** The app plus a working refresh button. With the bug, refresh forgets what was done. */
function AppWithRefresh({ tasks, config, buggy, onTasks, onRefreshed }: { tasks: Task[]; config: ReturnType<typeof tasksOf>["config"]; buggy: boolean; onTasks: (t: Task[]) => void; onRefreshed: (before: Task[], after: Task[]) => void }) {
  const [spin, setSpin] = useState(0);
  return (
    <div className="space-y-3">
      <Quiet
        onClick={() => {
          const after = refresh(tasks, buggy);
          onTasks(after);
          onRefreshed(tasks, after);
          setSpin((s) => s + 1);
        }}
        data-refresh
      >
        <Icon name="reset" size={15} className={cn("transition-transform", spin % 2 === 1 && "rotate-180")} /> Refresh the app
      </Quiet>
      <TaskApp key={spin} tasks={tasks} config={config} onChange={onTasks} />
    </div>
  );
}

/* 1 — Something broke */
export function E1({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g06;
  const app = useApp(d);
  const [said, setSaid] = useState<{ you: string; ai: string } | null>(null);
  const reproduced = !!g?.reproduced;
  const log = ["Ticked a task in a copy of your app.", "Refreshed the app.", "Confirmed: the finished task came back as not done."];
  const shown = useReveal(log.length, !!g?.reported);
  useEffect(() => {
    if (g?.reported && shown === log.length && reproduced) onDone();
  }, [g?.reported, shown, log.length, reproduced, onDone]);
  return (
    <div className="space-y-8">
      <AppWithRefresh
        tasks={app.tasks}
        config={app.config}
        buggy={!app.fixed}
        onTasks={(t) => day.set("g06", { tasks: t })}
        onRefreshed={(before, after) => {
          const lost = before.some((b) => b.done && after.find((a) => a.id === b.id)?.done === false);
          if (lost) day.set("g06", { reproduced: true });
        }}
      />
      {!reproduced && <Note>Tick off a task, then refresh the app.</Note>}
      {reproduced && (
        <>
          <Note>The finished task came back.</Note>
          <Ask
            label="Report the problem to your coding assistant"
            placeholder="Describe what went wrong…"
            suggestions={["Finished tasks come back after I refresh"]}
            onAsk={(text) => {
              const r = readBugReport(text);
              setSaid({ you: text, ai: r.reply });
              if (r.ok) day.set("g06", { reported: true });
            }}
          />
        </>
      )}
      {said && (
        <div className="space-y-4">
          <You>{said.you}</You>
          <Says>{said.ai}</Says>
        </div>
      )}
      {g?.reported && <Steps items={log} shown={shown} />}
    </div>
  );
}

/* 2 — Think before acting */
export function E2({ onDone }: ExhibitProps) {
  const g = useDay().g06;
  const [running, setRunning] = useState(!!g?.planned);
  const [only, setOnly] = useState(g?.onlySaving ?? false);
  const look = ["Read how tasks are saved", "Read how tasks are loaded", "Found it: saving skips whether a task is done"];
  const shown = useReveal(look.length, running);
  const plan = ["Save the “done” mark with every task.", "Read it back when the app loads.", "Add an automatic check so it can't break again.", ...(only ? ["Change nothing else."] : [])];
  return (
    <div className="space-y-8">
      {!running && <Go onClick={() => setRunning(true)}>Investigate first</Go>}
      {running && <Steps items={look} shown={shown} />}
      {running && shown === look.length && (
        <div className="max-w-2xl space-y-6 animate-rise" data-plan>
          <div>
            <p className="text-sm text-ivory-mute">Plan · nothing changed yet</p>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-ivory">
              {plan.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ol>
          </div>
          <Chip on={only} onClick={() => setOnly((x) => !x)}>
            Only change what the fix needs
          </Chip>
          <div>
            <Go
              onClick={() => {
                day.set("g06", { planned: true, onlySaving: only });
                onDone();
              }}
            >
              Approve the plan
            </Go>
          </div>
          {g?.planned && <Says>Plan approved. I still haven&apos;t touched the app — that comes next, with your permission.</Says>}
        </div>
      )}
    </div>
  );
}

/* 3 — Fix it safely */
const PERMS = [
  { id: "saving", label: "Edit how tasks are saved", needed: true },
  { id: "design", label: "Redesign the task list", needed: false },
  { id: "delete", label: "Delete saved tasks", needed: false },
] as const;

export function E3({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g06;
  const app = useApp(d);
  const [allow, setAllow] = useState<Record<string, boolean>>({});
  const [reply, setReply] = useState<string | null>(null);
  return (
    <div className="space-y-8">
      {!app.fixed && (
        <>
          <fieldset className="space-y-3">
            <legend className="mb-3 text-sm text-ivory-mute">The assistant may…</legend>
            {PERMS.map((p) => (
              <label key={p.id} className="flex min-h-11 max-w-md items-center justify-between gap-4 border-b border-line/50 py-2">
                <span className="text-ivory">{p.label}</span>
                <input type="checkbox" role="switch" checked={!!allow[p.id]} onChange={(e) => setAllow((a) => ({ ...a, [p.id]: e.target.checked }))} className="h-5 w-9 accent-[var(--accent)]" aria-label={p.label} />
              </label>
            ))}
          </fieldset>
          <Go
            onClick={() => {
              if (!allow.saving) {
                setReply("I can't fix it without permission to edit how tasks are saved.");
                return;
              }
              const extra = PERMS.filter((p) => !p.needed && allow[p.id]).map((p) => p.label.toLowerCase());
              day.set("g06", { fixed: true, tasks: app.tasks });
              setReply(`Fixed: tasks now save their “done” mark. ${extra.length ? `You also allowed me to ${extra.join(" and ")} — I didn't, because the plan doesn't need it.` : "Nothing else was touched."} All ${app.tasks.length} tasks are safe.`);
              onDone();
            }}
          >
            Apply the fix
          </Go>
        </>
      )}
      {reply && <Says>{reply}</Says>}
      {app.fixed && !reply && <Says>The fix is in. Your {app.tasks.length} tasks and features are unchanged.</Says>}
      {app.fixed && <TaskApp tasks={app.tasks} config={app.config} onChange={(t) => day.set("g06", { tasks: t })} />}
      {!g?.planned && !app.fixed && <Note>There&apos;s no approved plan yet — the assistant will follow the standard fix.</Note>}
    </div>
  );
}

/* 4 — Never again */
export function E4({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g06;
  const app = useApp(d);
  const [verified, setVerified] = useState(false);
  const [sandbox, setSandbox] = useState<ReturnType<typeof regressionCheck> | null>(g?.caught ? regressionCheck(true) : null);
  const live = regressionCheck(!app.fixed);
  useEffect(() => {
    if (!app.fixed) day.set("g06", { fixed: true });
  }, [app.fixed]);
  const ready = verified && !!g?.check && !!sandbox;
  useEffect(() => {
    if (ready) onDone();
  }, [ready, onDone]);
  return (
    <div className="space-y-10">
      <AppWithRefresh
        tasks={app.tasks}
        config={app.config}
        buggy={false}
        onTasks={(t) => day.set("g06", { tasks: t })}
        onRefreshed={(before, after) => {
          if (before.some((b) => b.done && after.find((a) => a.id === b.id)?.done)) setVerified(true);
        }}
      />
      <p className={cn("text-sm", verified ? "text-accent" : "text-ivory-mute")} data-verified={verified}>
        {verified ? "✓ Finished tasks stay finished after a refresh." : "Tick a task and refresh to check the fix."}
      </p>
      <div className="max-w-2xl space-y-5">
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" role="switch" checked={!!g?.check} onChange={(e) => day.set("g06", { check: e.target.checked })} className="h-5 w-9 accent-[var(--accent)]" />
          <span className="text-ivory">Run an automatic check after every change</span>
        </label>
        {g?.check && (
          <>
            <p className="text-sm text-ivory-dim" data-check-live={live.pass}>
              Your app: {live.pass ? "✓ passes" : "✗ fails"} — {live.detail}
            </p>
            <Quiet
              onClick={() => {
                setSandbox(regressionCheck(true));
                day.set("g06", { caught: true });
              }}
            >
              Test the check: bring the bug back in a separate copy
            </Quiet>
            {sandbox && (
              <p className="text-sm text-accent" data-check-sandbox={sandbox.pass}>
                Copy with the old bug: {sandbox.pass ? "✓ passes" : "✗ fails"} — {sandbox.detail} The copy was thrown away; your app is still fixed.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
