"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ExhibitPart } from "@/components/ui/ExhibitPart";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback } from "@/components/ui/Feedback";
import { Icon, type IconName } from "@/components/ui/Icon";
import { SimLabel } from "@/components/ui/SimLabel";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  COMPONENT_ORDER,
  COMPONENTS,
  isStationComplete,
  PERMISSION_INDEX,
  PIECES,
  RELATIONS,
  relationsMatched,
  streamFor,
  STREAM_LENGTH,
  type ComponentId,
  type EventKind,
  type PermissionChoice,
  type PlatformPiece,
} from "@/sim/g04/managed";
import type { ExhibitProps } from "../types";

const EVENT_MS = 450;

const KIND: Record<EventKind, { icon: IconName; cls: string }> = {
  status: { icon: "info", cls: "text-info" },
  tool: { icon: "arrow-right", cls: "text-accent" },
  progress: { icon: "step", cls: "text-ivory-dim" },
  error: { icon: "alert", cls: "text-bad" },
  retry: { icon: "reset", cls: "text-ok" },
  permission: { icon: "lock", cls: "text-warn" },
  evaluation: { icon: "eye", cls: "text-accent" },
  done: { icon: "flag", cls: "text-ok" },
};

export default function ManagedAgentStation({ onComplete }: ExhibitProps) {
  const [explored, setExplored] = useState<ComponentId[]>([]);
  const [open, setOpen] = useState<ComponentId | null>(null);
  const [cursor, setCursor] = useState(0);
  const [running, setRunning] = useState(false);
  const [choice, setChoice] = useState<PermissionChoice | null>(null);
  const [answers, setAnswers] = useState<Record<string, PlatformPiece | undefined>>({});

  const matched = relationsMatched(answers);
  useCompletion(isStationComplete(explored, cursor, choice, matched), onComplete);

  const waiting = cursor >= PERMISSION_INDEX && !choice;
  const finished = cursor >= STREAM_LENGTH;
  const events = streamFor(cursor, choice);
  const progress = Math.round((Math.min(cursor, STREAM_LENGTH) / STREAM_LENGTH) * 100);

  useEffect(() => {
    if (!running || waiting || finished) return;
    const t = window.setTimeout(() => setCursor((c) => c + 1), EVENT_MS);
    return () => window.clearTimeout(t);
  }, [running, waiting, finished, cursor]);

  function explore(id: ComponentId) {
    setOpen(id);
    if (!explored.includes(id)) setExplored((e) => [...e, id]);
  }

  const allExplored = COMPONENT_ORDER.every((c) => explored.includes(c));

  return (
    <div>
      <Checklist
        items={[
          { label: "Explore all four parts", done: allExplored },
          { label: "Handle the permission request", done: choice !== null },
          { label: "See the run complete", done: finished },
          { label: "Match the platform pieces", done: matched },
        ]}
      />

      <ExhibitPart
        number={1}
        title="The four parts"
        intro={
          <span className="inline-flex flex-wrap items-center gap-2">
            Open each part of a managed agent. <SimLabel kind="course" compact />
          </span>
        }
        className="mt-10"
      >
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 lg:grid-cols-4">
          {COMPONENT_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={open === id}
              aria-label={`Explore ${COMPONENTS[id].name}`}
              onClick={() => explore(id)}
              className={cn(
                "relative flex min-h-20 flex-col items-start justify-end rounded-b-[8px] border-t-2 px-3 pt-3 pb-3 text-left transition-colors",
                open === id ? "border-accent bg-accent-soft" : "border-line/70 hover:border-accent/60 hover:bg-ivory/[0.04]",
              )}
            >
              <span className="font-mono text-xs text-accent">{String(COMPONENT_ORDER.indexOf(id) + 1).padStart(2, "0")}</span>
              <span className="flex items-center gap-1.5 font-display text-xl text-ivory">
                {COMPONENTS[id].name}
                {!explored.includes(id) && <Icon name="arrow-right" size={14} className="text-ivory-mute" />}
              </span>
              {explored.includes(id) && <Icon name="check" size={15} className="absolute right-3 top-3 text-ok" />}
            </button>
          ))}
        </div>
        <div className="mt-6 min-h-16 max-w-3xl" aria-live="polite">
          {open ? (
            <div key={open} className="animate-rise">
              <p className="text-lg text-ivory">{COMPONENTS[open].is}</p>
              <p className="mt-1 text-ivory-mute">In this run: {COMPONENTS[open].here}</p>
            </div>
          ) : (
            <p className="text-ivory-mute">Select a part to see what it is.</p>
          )}
        </div>
      </ExhibitPart>

      <ExhibitPart
        number={2}
        title="Supervise the run"
        intro="Atlas re-prioritises 1,800 historical tickets (fictional) — a job too long for one conversation."
        ready={allExplored}
      >
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <Button variant="primary" icon={running ? "pause" : "play"} disabled={finished || waiting} onClick={() => setRunning((r) => !r)}>
            {cursor === 0 ? "Start the session" : running ? "Pause the stream" : "Resume the stream"}
          </Button>
          <Button variant="ghost" icon="step" disabled={finished || waiting} onClick={() => setCursor((c) => c + 1)}>
            Next event
          </Button>
          <SimLabel kind="illustrative" compact />
        </div>
        <div className="rounded-[6px] bg-ink-950/80 p-4 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b hairline pb-3">
            <span className="font-mono text-xs text-ivory-mute">session_7 · events</span>
            <span className="font-mono text-xs text-ivory">{progress}%</span>
          </div>
          <ol className="mt-3 min-h-48 space-y-1 font-mono text-[0.8rem]" aria-label="Event stream" aria-live="polite">
            {events.map((e, i) => (
              <li key={i} className={cn("flex gap-2.5 rounded-[4px] px-2 py-1.5", e.kind === "permission" && "bg-warn/10")}>
                <Icon name={KIND[e.kind].icon} size={15} className={cn("mt-0.5 shrink-0", KIND[e.kind].cls)} />
                <span className="w-20 shrink-0 uppercase text-ivory-mute">{e.kind}</span>
                <span className="text-ivory-dim">{e.text}</span>
              </li>
            ))}
            {cursor === 0 && <li className="px-2 py-1.5 text-ivory-mute">No session yet.</li>}
          </ol>
          {waiting && (
            <div className="animate-rise mt-4 border-l-2 border-warn/70 pl-4">
              <p className="font-medium text-ivory">Atlas is paused, waiting for you.</p>
              <p className="mt-1 text-sm text-ivory-dim">Approve writing 42 priority changes to production, or deny and keep them as a proposal?</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="primary" icon="unlock" onClick={() => setChoice("approve")}>
                  Approve the change
                </Button>
                <Button variant="ghost" icon="lock" onClick={() => setChoice("deny")}>
                  Deny — keep as proposal
                </Button>
              </div>
            </div>
          )}
        </div>
        {finished && (
          <Feedback className="mt-6" tone="ok" title="Run complete.">
            {choice === "approve" ? "You approved the one consequential change; the reviewer agent caught two mistakes." : "You kept a human gate on production; the reviewer agent still caught two mistakes."}
          </Feedback>
        )}
      </ExhibitPart>

      <ExhibitPart
        number={3}
        title="Around the agent"
        intro={
          <span className="inline-flex flex-wrap items-center gap-2">
            Which platform piece plays each role? <SimLabel kind="course" compact />
          </span>
        }
        ready={finished}
      >
        <ul className="divide-y divide-line/60 border-y hairline">
          {RELATIONS.map((r) => {
            const a = answers[r.id];
            return (
              <li key={r.id} className="grid gap-3 py-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div>
                  <p className="text-ivory">{r.text}</p>
                  {a && <p className={a === r.answer ? "mt-1 text-sm text-ok" : "mt-1 text-sm text-bad"}>{a === r.answer ? "That's its role." : "Not quite — what is this piece actually for?"}</p>}
                </div>
                <ChoiceChips<PlatformPiece>
                  legend={`Platform piece for: ${r.text}`}
                  hideLegend
                  value={a ?? null}
                  onChange={(v) => setAnswers((x) => ({ ...x, [r.id]: v }))}
                  options={(Object.keys(PIECES) as PlatformPiece[]).map((p) => ({ value: p, label: PIECES[p] }))}
                />
              </li>
            );
          })}
        </ul>
      </ExhibitPart>
    </div>
  );
}
