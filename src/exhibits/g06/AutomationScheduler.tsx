"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { useCompletion } from "@/lib/useCompletion";
import { DAYS, JOBS, judgeJobs, MECHANISMS, runsInWeek, type Mechanism } from "@/sim/g06/scheduler";
import type { ExhibitProps } from "../types";

const LANE_H = 34;
const LABEL_W = 124;
const DAY_W = 100;

export default function AutomationScheduler({ onComplete }: ExhibitProps) {
  const [answers, setAnswers] = useState<Record<string, Mechanism | undefined>>({});
  const [checked, setChecked] = useState(false);
  const [simulated, setSimulated] = useState(false);

  const judged = judgeJobs(answers);
  const matched = checked && judged.allCorrect;
  useCompletion(matched && simulated, onComplete);

  return (
    <div>
      <Checklist
        items={[
          { label: "Match all five jobs", done: matched },
          { label: "Simulate the week", done: simulated },
        ]}
      />

      <div className="mt-10 flex flex-wrap items-baseline justify-between gap-3">
        <p className="max-w-2xl text-lg text-ivory-dim">Five jobs for next week. Choose how each one should start, then run the week.</p>
        <SimLabel kind="course" compact />
      </div>

      <ol className="mt-6 divide-y divide-line/60">
        {JOBS.map((job, i) => {
          const r = judged.results[i]!;
          return (
            <li key={job.id} className="grid gap-4 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-10">
              <p className="text-ivory"><span className="mr-2 font-mono text-xs text-accent">Job {i + 1}</span>{job.text}</p>
              <div>
                <ChoiceChips<Mechanism>
                  legend={`Job ${i + 1}`}
                  hideLegend
                  value={answers[job.id] ?? null}
                  onChange={(v) => { setAnswers((a) => ({ ...a, [job.id]: v })); setChecked(false); setSimulated(false); }}
                  options={(Object.keys(MECHANISMS) as Mechanism[]).map((m) => ({ value: m, label: MECHANISMS[m].name }))}
                />
                {checked && (
                  <p className={r.correct ? "mt-3 text-sm text-ok" : "mt-3 text-sm text-bad"}>
                    {r.correct ? `Correct — ${MECHANISMS[job.answer].short.toLowerCase()}.` : "Not the best fit. Ask: what starts this work, and where does it run?"}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button variant="secondary" disabled={!judged.allAnswered} onClick={() => setChecked(true)}>Check assignments</Button>
        <Button variant="primary" icon="play" disabled={!matched} onClick={() => setSimulated(true)}>Simulate the week</Button>
      </div>
      {checked && (
        <Feedback className="mt-6" tone={judged.allCorrect ? "ok" : "bad"} title={judged.allCorrect ? "Every job has the right starting point" : `${judged.correctCount} of ${JOBS.length} matched`}>
          {judged.allCorrect ? "Now run the week and watch when — and where — each one fires." : "Look at the trigger: a clock, a pipeline, a GitHub event, a need for isolation, or your own application."}
        </Feedback>
      )}

      {simulated && (
        <figure className="mt-14 space-y-4 border-t hairline pt-8">
          <div className="flex items-center justify-between gap-2">
            <figcaption className="eyebrow">Operations board · one week · {runsInWeek()} runs</figcaption>
            <SimLabel kind="illustrative" compact />
          </div>
          <div className="overflow-x-auto">
            <svg viewBox={`0 0 ${LABEL_W + DAY_W * 7} ${LANE_H * JOBS.length + 24}`} className="w-full min-w-[36rem] animate-rise" role="img"
              aria-label={`Timeline: ${JOBS.map((j) => `${MECHANISMS[j.answer].name}, ${j.runs.length} runs`).join("; ")}`}>
              {DAYS.map((d, i) => (
                <g key={d}>
                  <line x1={LABEL_W + i * DAY_W} x2={LABEL_W + i * DAY_W} y1={0} y2={LANE_H * JOBS.length} className="stroke-line" />
                  <text x={LABEL_W + i * DAY_W + 6} y={LANE_H * JOBS.length + 16} className="fill-ivory-mute text-[11px]">{d}</text>
                </g>
              ))}
              {JOBS.map((j, lane) => (
                <g key={j.id}>
                  <text x={4} y={lane * LANE_H + 26} className="fill-ivory-mute text-[11px]">{MECHANISMS[j.answer].name}</text>
                  {j.runs.map((r, k) => (
                    <rect key={k} x={LABEL_W + r.day * DAY_W + (r.hour / 24) * DAY_W} y={lane * LANE_H + 16 + (j.id === "parallel" ? k * 6 : 0)}
                      width={Math.max(4, (r.hours / 24) * DAY_W)} height={j.id === "parallel" ? 5 : 10} rx={2} className="fill-accent" />
                  ))}
                </g>
              ))}
            </svg>
          </div>
          <ul className="grid gap-1 text-sm text-ivory-dim sm:grid-cols-2">
            {JOBS.map((j) => <li key={j.id}><span className="text-ivory">{MECHANISMS[j.answer].name}:</span> {j.trigger}</li>)}
          </ul>
        </figure>
      )}
      {simulated && (
        <Feedback className="mt-6" tone="ok" title="The week ran without anyone pressing start">
          A clock, a pipeline, a pull request and your own product each started work. Two features were built side by side in isolated worktrees, so neither overwrote the other.
        </Feedback>
      )}
    </div>
  );
}
