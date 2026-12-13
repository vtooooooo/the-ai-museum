"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { Toggle } from "@/components/ui/Toggle";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  EMPTY_CONFIG,
  GUARDS,
  INSTRUCTIONS,
  OBJECTIVES,
  runAgent,
  TOOLS,
  type AgentConfig,
  type GuardId,
  type Instructions,
  type ObjectiveId,
  type Outcome,
  type RunResult,
  type ToolId,
} from "@/sim/g04/agent";
import type { ExhibitProps } from "../types";
import { Orbit } from "./Orbit";

const STEP_MS = 350;

const OUTCOME: Record<Outcome, { tone: "ok" | "warn" | "bad"; title: string }> = {
  success: { tone: "ok", title: "Objective met." },
  stuck: { tone: "bad", title: "Stuck: a tool was missing." },
  looping: { tone: "bad", title: "Going in circles." },
  incomplete: { tone: "warn", title: "Stopped early, job half done." },
  unsafe: { tone: "bad", title: "Risky action taken without approval." },
};

function toggleIn<T>(list: readonly T[], v: T, on: boolean): T[] {
  return on ? (list.includes(v) ? [...list] : [...list, v]) : list.filter((x) => x !== v);
}

export default function BuildAnAgent({ onComplete }: ExhibitProps) {
  const [c, setC] = useState<AgentConfig>(EMPTY_CONFIG);
  const [run, setRun] = useState<RunResult | null>(null);
  const [shown, setShown] = useState(0);
  const [passed, setPassed] = useState(false);

  useCompletion(passed, onComplete);

  const finished = !!run && shown >= run.steps.length;

  useEffect(() => {
    if (!run || shown >= run.steps.length) return;
    const t = window.setTimeout(() => reveal(shown + 1), STEP_MS);
    return () => window.clearTimeout(t);
  });

  function reveal(n: number) {
    if (!run) return;
    setShown(n);
    if (n >= run.steps.length && run.passed) setPassed(true);
  }

  function update(next: Partial<AgentConfig>) {
    setC((x) => ({ ...x, ...next }));
    setRun(null);
    setShown(0);
  }

  const objective = c.objective ? OBJECTIVES[c.objective] : null;
  const current = run && shown > 0 ? run.steps[Math.min(shown, run.steps.length) - 1] : null;

  return (
    <div>
      <Checklist
        items={[
          { label: "Give it exactly the tools its job needs", done: passed || (!!objective && objective.needs.every((t) => c.tools.includes(t)) && c.tools.every((t) => objective.needs.includes(t))) },
          { label: "Give it clear instructions", done: passed || c.instructions === "clear" },
          { label: "Guard the risky action", done: passed || (!!objective && c.guards.includes(objective.risky.guard)) },
          { label: "Complete a successful run", done: passed },
        ]}
      />

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* Configurator */}
        <div className="space-y-10">
          <ChoiceChips<ObjectiveId>
            legend="1 · Objective"
            layout="stack"
            value={c.objective}
            onChange={(v) => update({ objective: v })}
            options={(Object.keys(OBJECTIVES) as ObjectiveId[]).map((id) => ({ value: id, label: OBJECTIVES[id].name, description: OBJECTIVES[id].brief }))}
          />
          <fieldset>
            <legend className="eyebrow mb-2">2 · Tools</legend>
            <div className="grid gap-x-4 sm:grid-cols-2">
              {(Object.keys(TOOLS) as ToolId[]).map((t) => (
                <Toggle key={t} label={TOOLS[t].name} description={TOOLS[t].does} checked={c.tools.includes(t)} onChange={(on) => update({ tools: toggleIn(c.tools, t, on) })} />
              ))}
            </div>
          </fieldset>
          <div>
            <ChoiceChips<Instructions>
              legend="3 · Instructions"
              value={c.instructions}
              onChange={(v) => update({ instructions: v })}
              options={(Object.keys(INSTRUCTIONS) as Instructions[]).map((i) => ({ value: i, label: INSTRUCTIONS[i].name }))}
            />
            {c.instructions === "clear" && <p className="mt-3 border-l-2 border-accent/60 pl-4 text-sm text-ivory-dim">{INSTRUCTIONS.clear.text}</p>}
          </div>
          <fieldset>
            <legend className="eyebrow mb-2">4 · Guardrails</legend>
            <div>
              {(Object.keys(GUARDS) as GuardId[]).map((g) => (
                <Toggle key={g} label={GUARDS[g].name} description={GUARDS[g].description} checked={c.guards.includes(g)} onChange={(on) => update({ guards: toggleIn(c.guards, g, on) })} />
              ))}
            </div>
          </fieldset>
        </div>

        {/* Orbit + run log */}
        <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="bg-[radial-gradient(60%_60%_at_50%_45%,var(--accent-soft),transparent)] py-4">
            <Orbit phase={current?.phase ?? null} laps={run ? shown : undefined} tone={finished && run ? OUTCOME[run.outcome].tone : "accent"} finished={finished} />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Button variant="primary" icon="play" disabled={!c.objective || (!!run && !finished)} onClick={() => { setRun(runAgent(c)); setShown(0); }}>
                Run the agent
              </Button>
              {run && !finished && (
                <Button variant="ghost" icon="step" onClick={() => reveal(run.steps.length)}>
                  Show all steps
                </Button>
              )}
            </div>
            {!c.objective && <p className="mt-3 text-center text-sm text-ivory-mute">Choose an objective first.</p>}
          </div>
          {run && (
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-3">
                <p className="eyebrow">Run log</p>
                <SimLabel kind="simulation" compact />
                {finished && (
                  <span className="ml-auto flex items-center gap-2">
                    <StatusPill tone={OUTCOME[run.outcome].tone}>{run.outcome}</StatusPill>
                    <span className="text-xs text-ivory-mute">{run.steps.length} steps</span>
                  </span>
                )}
              </div>
              <ol className="max-h-80 divide-y divide-line/50 overflow-y-auto border-y hairline pr-1" aria-label="Run log">
                {run.steps.slice(0, shown).map((s, i) => (
                  <li key={i} className={cn("flex gap-3 border-l-2 py-2 pl-3 text-sm", s.phase === "stop" ? "border-l-bad/70" : s.phase === "pause" ? "border-l-warn/70" : "border-l-transparent")}>
                    <span className="w-16 shrink-0 font-mono text-xs uppercase text-accent">{s.phase}</span>
                    <span className="text-ivory-dim">{s.text}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {finished && run && (
            <Feedback tone={run.passed ? "ok" : OUTCOME[run.outcome].tone === "ok" ? "warn" : OUTCOME[run.outcome].tone} title={run.outcome === "success" && !run.passed ? "Objective met — with more access than it needed." : OUTCOME[run.outcome].title}>
              {run.outcome === "success" && run.extraTools.length > 0
                ? `Atlas also had ${run.extraTools.map((t) => TOOLS[t].name).join(" and ")}, which this job never used. Give an agent only the tools its job needs — least privilege limits what can go wrong.`
                : run.outcome === "success"
                  ? "Observe, decide, act, verify — round the loop until done, pausing for a person at the one consequential step."
                  : run.outcome === "stuck"
                    ? `This objective needs: ${objective?.needs.map((t) => TOOLS[t].name).join(", ")}.`
                    : run.outcome === "looping"
                      ? "Without instructions an agent has no idea what done means. Clear instructions give it a goal and a stopping point; a step limit is the safety net."
                      : run.outcome === "incomplete"
                        ? "“Handle it” left the agent to guess where the job ended. Say what done looks like."
                        : `Add the guardrail “${objective ? GUARDS[objective.risky.guard].name : ""}”: autonomy for the routine steps, a person for the consequential one.`}
            </Feedback>
          )}
        </div>
      </div>
    </div>
  );
}
