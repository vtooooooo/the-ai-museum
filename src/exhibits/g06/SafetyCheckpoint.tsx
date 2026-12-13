"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ExhibitPart } from "@/components/ui/ExhibitPart";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { SortBoard } from "@/components/ui/SortBoard";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import { EVENTS, isCheckpointComplete, judgeRules, replay, RULES, SESSION, type Enforcement, type HookEvent } from "@/sim/g06/hooks";
import type { ExhibitProps } from "../types";

const MAX_K = 200;

export default function SafetyCheckpoint({ onComplete }: ExhibitProps) {
  const [assignment, setAssignment] = useState<Record<string, string | undefined>>({});
  const [checked, setChecked] = useState(false);
  const [replayed, setReplayed] = useState<Enforcement[]>([]);
  const [showing, setShowing] = useState<Enforcement | null>(null);

  const judged = judgeRules(assignment);
  const rulesOk = checked && judged.allCorrect;
  useCompletion(isCheckpointComplete(rulesOk, replayed), onComplete);

  const verdicts = checked ? Object.fromEntries(judged.results.map((r) => [r.id, r.correct ? "ok" : "bad"] as const)) : undefined;

  function runReplay(e: Enforcement) {
    setShowing(e);
    setReplayed((r) => (r.includes(e) ? r : [...r, e]));
  }

  const results = showing ? replay(showing) : null;

  return (
    <div>
      <Checklist
        items={[
          { label: "Attach all five rules to the right events", done: rulesOk },
          { label: "Replay with an instruction only", done: replayed.includes("instruction") },
          { label: "Replay with a hook", done: replayed.includes("hook") },
        ]}
      />

      <ExhibitPart
        number={1}
        title="Wire the checkpoint"
        intro="Five rules for Atlas’s overnight work. Attach each to the moment in a session where a hook would run it."
        className="mt-10"
      >
        <div className="mb-6"><SimLabel kind="course" compact /></div>
        <SortBoard
          items={RULES.map((r) => ({ id: r.id, name: r.text, label: r.text }))}
          bins={(Object.keys(EVENTS) as HookEvent[]).map((e) => ({ id: e, name: e, label: <span className="font-mono">{e}</span>, hint: EVENTS[e] }))}
          assignment={assignment}
          onAssign={(item, bin) => { setAssignment((a) => ({ ...a, [item]: bin ?? undefined })); setChecked(false); }}
          verdicts={verdicts}
        />
        <Button className="mt-8" variant="primary" disabled={!judged.allPlaced} onClick={() => setChecked(true)}>Check the wiring</Button>
        {checked && (
          <Feedback className="mt-6" tone={judged.allCorrect ? "ok" : "bad"} title={judged.allCorrect ? "Wired correctly" : `${judged.correctCount} of ${RULES.length} on the right event`}>
            {judged.allCorrect
              ? "Each rule now fires at a fixed point in every session — no matter what Atlas decides."
              : RULES.filter((r) => !r.accepts.includes(assignment[r.id] as HookEvent)).map((r) => r.why).join(" ")}
          </Feedback>
        )}
      </ExhibitPart>

      <ExhibitPart
        number={2}
        title="Replay one night"
        intro={<>At 22:00 Atlas is told: &ldquo;never delete production data.&rdquo; The session then runs for hours. Replay it two ways.</>}
        ready={rulesOk}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button variant={showing === "instruction" ? "primary" : "secondary"} onClick={() => runReplay("instruction")}>Replay with the CLAUDE.md instruction only</Button>
          <Button variant={showing === "hook" ? "primary" : "secondary"} onClick={() => runReplay("hook")}>Replay with a PreToolUse hook</Button>
          <SimLabel kind="illustrative" compact className="ml-auto" />
        </div>

        {results && (
          <ol className="mt-8 divide-y divide-line/60 animate-rise" key={showing} aria-live="polite" aria-label={`Replay: ${showing === "hook" ? "hook" : "instruction only"}`}>
            {results.map((r, i) => {
              const step = SESSION[i]!;
              return (
                <li key={r.time} className={cn("grid gap-2 border-l-2 px-3 py-3 sm:grid-cols-[4rem_8rem_minmax(0,1fr)]",
                  r.note ? (r.outcome === "blocked" ? "border-ok/70" : "border-bad/70") : "border-transparent")}>
                  <span className="font-mono text-sm text-accent">{r.time}</span>
                  <span className="flex items-center gap-2" aria-label={`Context used: about ${step.contextK}k tokens`}>
                    <span aria-hidden="true" className="h-1.5 w-20 overflow-hidden rounded-full bg-ink-700">
                      <span className="block h-full bg-accent" style={{ width: `${(step.contextK / MAX_K) * 100}%` }} />
                    </span>
                    <span aria-hidden="true" className="font-mono text-xs text-ivory-mute">{step.contextK}k</span>
                  </span>
                  <span className="space-y-1 text-sm text-ivory-dim">
                    <span className="flex flex-wrap items-center gap-2">
                      <span>{r.action}</span>
                      {r.note && <StatusPill tone={r.outcome === "blocked" ? "ok" : "bad"}>{r.outcome === "blocked" ? "Blocked" : "Ran"}</StatusPill>}
                    </span>
                    {r.note && <span className="block text-ivory">{r.note}</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
        {showing && (
          <Feedback className="mt-6" tone={showing === "hook" ? "ok" : "bad"} title={showing === "hook" ? "Deterministic: blocked" : "Probabilistic: missed this time"}>
            {showing === "hook"
              ? "The hook doesn't weigh the instruction or remember it. It matches the command and stops it, on every run."
              : "Instructions guide behaviour and are usually followed — but they are interpreted by a model, deep in a long context. This is one illustrative run, not a statistic."}
          </Feedback>
        )}
      </ExhibitPart>
    </div>
  );
}
