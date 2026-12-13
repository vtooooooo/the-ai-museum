"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  DISTINCTION, GOALS, isAutonomyComplete, MODES, runOvernight, SUPERVISION,
  type Goal, type Mode, type Run, type Supervision,
} from "@/sim/g06/autonomy";
import type { ExhibitProps } from "../types";

type Answer = (typeof DISTINCTION.options)[number]["value"];

export default function AutonomyConsole({ onComplete }: ExhibitProps) {
  const [mode, setMode] = useState<Mode>("manual");
  const [goal, setGoal] = useState<Goal>("vague");
  const [supervision, setSupervision] = useState<Supervision>("morning");
  const [run, setRun] = useState<Run | null>(null);
  const [verified, setVerified] = useState(false);
  const [sawFalseSuccess, setSawFalseSuccess] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [checked, setChecked] = useState(false);

  const answeredRight = checked && answer === DISTINCTION.answer;
  useCompletion(isAutonomyComplete(verified, answeredRight), onComplete);

  function launch() {
    const r = runOvernight(mode, goal, supervision);
    setRun(r);
    if (r.correct) setVerified(true);
    if (r.outcome === "false-success") setSawFalseSuccess(true);
  }

  function change<T>(set: (v: T) => void) {
    return (v: T) => { set(v); setRun(null); };
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="space-y-2">
          <p className="text-ivory-dim">
            The task for tonight: <span className="text-ivory">the invoice tests fail now and then.</span> Configure Atlas, start the run, and read the morning report.
          </p>
          <div className="flex flex-wrap gap-2"><SimLabel kind="course" compact /><SimLabel kind="illustrative" compact /></div>
        </div>
        <Checklist
          items={[
            { label: "Get a run that is genuinely fixed", done: verified },
            { label: "Answer: allowed vs correct", done: answeredRight },
          ]}
        />
      </div>

      {/* Console */}
      <div className="rounded-[14px] border hairline bg-ink-950 p-4 sm:p-5">
        <p className="eyebrow mb-3">Overnight console</p>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <ChoiceChips<Mode>
            legend="Permission mode"
            layout="grid"
            value={mode}
            onChange={change(setMode)}
            options={(Object.keys(MODES) as Mode[]).map((m) => ({ value: m, label: MODES[m].name, description: MODES[m].summary }))}
          />
          <div className="space-y-5">
            <ChoiceChips<Goal>
              legend="Goal"
              layout="stack"
              value={goal}
              onChange={change(setGoal)}
              options={(Object.keys(GOALS) as Goal[]).map((g) => ({ value: g, label: GOALS[g].label, description: GOALS[g].text }))}
            />
            <ChoiceChips<Supervision>
              legend="Supervision"
              layout="wrap"
              value={supervision}
              onChange={change(setSupervision)}
              options={(Object.keys(SUPERVISION) as Supervision[]).map((s) => ({ value: s, label: SUPERVISION[s] }))}
            />
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t hairline pt-4">
          <Button variant="primary" icon="play" onClick={launch}>Start the overnight run</Button>
          {mode === "bypass" && <span className="text-sm text-warn">Bypass Permissions runs everything without checks.</span>}
        </div>
      </div>

      {run && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_14rem]" aria-live="polite">
          <ol className="relative space-y-3 border-l border-accent/40 pl-5" aria-label="Overnight log">
            {run.log.map((line, i) => (
              <li key={i} className="relative font-mono text-sm text-ivory-dim">
                <span aria-hidden="true" className={cn("absolute -left-[1.6rem] top-1.5 h-2.5 w-2.5 rounded-full", i === run.log.length - 1 ? "bg-accent" : "bg-ink-700 ring-1 ring-accent/50")} />
                <span className="text-accent">{line.slice(0, 5)}</span>{line.slice(5)}
              </li>
            ))}
          </ol>
          <div className="space-y-2 rounded-[10px] border hairline p-3">
            <p className="eyebrow">Morning report</p>
            <p className="flex items-center justify-between text-sm text-ivory-dim">Allowed to proceed <StatusPill tone={run.authorised ? "ok" : "info"}>{run.authorised ? "Yes" : "No"}</StatusPill></p>
            <p className="flex items-center justify-between text-sm text-ivory-dim">Actually fixed <StatusPill tone={run.correct ? "ok" : "bad"}>{run.correct ? "Yes" : "No"}</StatusPill></p>
          </div>
        </div>
      )}

      {run && (
        <Feedback
          tone={run.outcome === "verified" ? "ok" : run.outcome === "risky-verified" || run.outcome === "plan-only" || run.outcome === "stalled" ? "warn" : "bad"}
          title={{
            stalled: "Stalled overnight",
            "plan-only": "A plan, not a fix",
            "false-success": "“Fixed” — but not really",
            verified: "Verified fix",
            "risky-verified": "Verified — with no safety net",
          }[run.outcome]}
        >
          {run.summary}
        </Feedback>
      )}

      {(sawFalseSuccess || verified) && (
        <div className="space-y-3 rounded-[14px] border hairline p-4 sm:p-5">
          <ChoiceChips<Answer>
            legend={DISTINCTION.question}
            layout="stack"
            value={answer}
            onChange={(v) => { setAnswer(v); setChecked(false); }}
            options={DISTINCTION.options.map((o) => ({ value: o.value, label: o.label }))}
          />
          <Button variant="secondary" disabled={!answer} onClick={() => setChecked(true)}>Check answer</Button>
          {checked && (
            <Feedback tone={answeredRight ? "ok" : "bad"} title={answeredRight ? "Allowed ≠ correct" : "Not quite"}>
              {answeredRight
                ? "Permission modes decide what Atlas may do. Auto mode's check is about safety. Only tests, a measurable goal and review tell you whether the work is right."
                : "Auto mode judged the change safe to run. It never checked whether retries were the right fix — that's what the measurable goal caught."}
            </Feedback>
          )}
        </div>
      )}
    </div>
  );
}
