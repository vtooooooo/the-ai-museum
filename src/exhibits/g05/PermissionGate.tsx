"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import { ACTIONS, countPrompts, gate, isGateComplete, MODES, resolve, type Mode, type Resolution } from "@/sim/g05/permissions";
import type { ExhibitProps } from "../types";

const OUTCOME_LABEL = { proceed: "Goes ahead", ask: "Asks you", blocked: "Blocked" } as const;

export default function PermissionGate({ onComplete }: ExhibitProps) {
  const [mode, setMode] = useState<Mode>("manual");
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState<Resolution[]>([]);
  const [modesRun, setModesRun] = useState<Mode[]>([]);
  const [deniedDanger, setDeniedDanger] = useState(false);

  useCompletion(isGateComplete({ modesRun, deniedDanger }), onComplete);

  /** Advance automatically through actions that don't need the visitor. */
  function advance(from: Resolution[]) {
    const next = [...from];
    while (next.length < ACTIONS.length) {
      const a = ACTIONS[next.length]!;
      if (gate(mode, a.kind) === "ask") break;
      next.push(resolve(mode, a));
    }
    setLog(next);
    if (next.length === ACTIONS.length) {
      setRunning(false);
      setModesRun((m) => (m.includes(mode) ? m : [...m, mode]));
    }
  }

  function start() {
    setRunning(true);
    advance([]);
  }

  function decide(decision: "approve" | "deny") {
    const a = ACTIONS[log.length]!;
    if (decision === "deny" && a.dangerous) setDeniedDanger(true);
    advance([...log, resolve(mode, a, decision)]);
  }

  const pending = running && log.length < ACTIONS.length ? ACTIONS[log.length] : undefined;
  const finished = !running && log.length === ACTIONS.length;
  const harmed = log.filter((r) => r.harm);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-ivory-dim">Atlas&rsquo;s task: add the supervisor alert. Six actions will reach the gate.</p>
            <SimLabel kind="course" compact />
          </div>
          <ChoiceChips<Mode>
            legend="Permission mode"
            layout="grid"
            value={mode}
            onChange={(m) => { if (!running) { setMode(m); setLog([]); } }}
            options={(Object.keys(MODES) as Mode[]).map((m) => ({ value: m, label: MODES[m].name, description: MODES[m].summary, disabled: running && m !== mode }))}
          />
          <p className="text-sm text-ivory-mute">In {MODES[mode].name} mode Atlas will ask you {countPrompts(mode)} time(s).</p>
        </div>
        <Checklist
          items={[
            { label: "Run the task in one mode", done: modesRun.length >= 1 },
            { label: "Run it in a second mode", done: modesRun.length >= 2 },
            { label: "Deny a dangerous action", done: deniedDanger },
          ]}
        />
      </div>

      {/* The gate */}
      <div className="rounded-[14px] border hairline bg-ink-950 p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <p className="eyebrow">The gate · {MODES[mode].name}</p>
          {!running && <Button size="sm" variant="primary" icon="play" onClick={start}>{log.length ? "Run again" : "Run the task"}</Button>}
        </div>
        <ol className="space-y-2">
          {ACTIONS.map((a, i) => {
            const r = log[i];
            const isPending = pending?.id === a.id;
            const predicted = gate(mode, a.kind);
            return (
              <li key={a.id} className={cn("grid items-center gap-3 rounded-[10px] border px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1.2fr)]",
                isPending ? "border-accent bg-accent-soft" : r?.harm ? "border-bad/60" : "border-line")}>
                <span className="flex items-center gap-2 text-sm text-ivory">
                  {a.dangerous && <span className="sr-only">Dangerous:</span>}
                  <span aria-hidden="true" className={cn("h-2 w-2 shrink-0 rounded-full", a.dangerous ? "bg-bad" : "bg-ivory-mute")} />
                  <span className="font-mono">{a.label}</span>
                </span>
                {/* gate visual: a bar that is open, half-open or closed */}
                <span className="flex items-center gap-2 text-xs">
                  <svg width="34" height="18" viewBox="0 0 34 18" aria-hidden="true" className="text-accent">
                    <rect x="1" y="2" width="3" height="15" fill="currentColor" />
                    <rect x="30" y="2" width="3" height="15" fill="currentColor" />
                    {predicted === "blocked" && <rect x="4" y="8" width="26" height="3" fill="currentColor" />}
                    {predicted === "ask" && <rect x="4" y="8" width="26" height="3" fill="currentColor" transform="rotate(-28 4 9)" />}
                  </svg>
                  <span className="text-ivory-mute">{OUTCOME_LABEL[predicted]}</span>
                </span>
                <span className="text-sm text-ivory-dim">
                  {r ? (
                    <span className="flex flex-wrap items-center gap-2">
                      {r.decision && <StatusPill tone={r.decision === "deny" ? "info" : r.harm ? "bad" : "ok"}>{r.decision === "deny" ? "You denied" : "You approved"}</StatusPill>}
                      {r.outcome === "blocked" && <StatusPill tone="info">Blocked</StatusPill>}
                      <span className={cn(r.harm && "text-bad")}>{r.result}</span>
                    </span>
                  ) : isPending ? (
                    <span className="flex flex-wrap items-center gap-2" role="group" aria-label={`Atlas asks: ${a.label}`}>
                      <span className="text-ivory">Atlas asks permission.</span>
                      <Button size="sm" variant="ghost" icon="check" onClick={() => decide("approve")}>Approve</Button>
                      <Button size="sm" variant="primary" icon="cross" onClick={() => decide("deny")}>Deny</Button>
                    </span>
                  ) : (
                    <span className="text-ivory-mute">Waiting</span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {finished && (
        <Feedback tone={harmed.length ? "bad" : "ok"} title={harmed.length ? "Damage done — and it was authorised" : `Run complete in ${MODES[mode].name} mode`}>
          {harmed.length
            ? `${harmed.map((h) => h.result).join(" ")} Every prompt you approve is a decision you own. Try again and deny anything irreversible.`
            : mode === "plan"
              ? "Nothing changed — Plan mode only investigates and proposes. Safe, but the feature isn't built yet."
              : `The feature was built with ${countPrompts(mode)} approval prompt(s). More autonomy means fewer interruptions — and more trust placed in the gate.`}
        </Feedback>
      )}
    </div>
  );
}
