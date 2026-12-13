"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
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

  return (
    <div className="space-y-10">
      {/* Components */}
      <section aria-labelledby="mas-parts">
        <div className="flex flex-wrap items-center gap-2">
          <h3 id="mas-parts" className="font-display text-2xl text-ivory">1 · The four parts</h3>
          <SimLabel kind="course" compact />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {COMPONENT_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={open === id}
              aria-label={`Explore ${COMPONENTS[id].name}`}
              onClick={() => explore(id)}
              className={cn(
                "relative flex min-h-24 flex-col items-start justify-between rounded-[14px] border p-4 text-left transition-colors",
                open === id ? "border-accent bg-accent-soft" : "border-line bg-ink-850 hover:border-accent/60",
              )}
            >
              <span className="font-mono text-xs text-accent">{String(COMPONENT_ORDER.indexOf(id) + 1).padStart(2, "0")}</span>
              <span className="font-display text-xl text-ivory">{COMPONENTS[id].name}</span>
              {explored.includes(id) && <Icon name="check" size={15} className="absolute right-3 top-3 text-ok" />}
            </button>
          ))}
        </div>
        {open && (
          <div className="mt-3 rounded-[12px] border hairline bg-ink-950 p-4" aria-live="polite">
            <p className="text-ivory">{COMPONENTS[open].is}</p>
            <p className="mt-1 text-sm text-ivory-mute">In this run: {COMPONENTS[open].here}</p>
          </div>
        )}
      </section>

      {/* Event stream */}
      <section aria-labelledby="mas-stream" className="border-t hairline pt-8">
        <div className="flex flex-wrap items-center gap-2">
          <h3 id="mas-stream" className="font-display text-2xl text-ivory">2 · Supervise the run</h3>
          <SimLabel kind="illustrative" compact />
        </div>
        <p className="mt-1 text-sm text-ivory-mute">Atlas re-prioritises 1,800 historical tickets (fictional) — a job too long for one conversation.</p>
        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
          <div className="rounded-[14px] border border-accent/30 bg-ink-950 p-4">
            <div className="flex items-center justify-between gap-3 border-b hairline pb-3">
              <span className="font-mono text-xs text-ivory-mute">session_7 · events</span>
              <span className="font-mono text-xs text-ivory">{progress}%</span>
            </div>
            <ol className="mt-3 min-h-48 space-y-1.5 font-mono text-[0.8rem]" aria-label="Event stream" aria-live="polite">
              {events.map((e, i) => (
                <li key={i} className={cn("flex gap-2.5 rounded-[6px] px-2 py-1.5", e.kind === "permission" && "bg-warn/10")}>
                  <Icon name={KIND[e.kind].icon} size={15} className={cn("mt-0.5 shrink-0", KIND[e.kind].cls)} />
                  <span className="w-20 shrink-0 uppercase text-ivory-mute">{e.kind}</span>
                  <span className="text-ivory-dim">{e.text}</span>
                </li>
              ))}
              {cursor === 0 && <li className="px-2 py-1.5 text-ivory-mute">No session yet.</li>}
            </ol>
            {waiting && (
              <div className="mt-4 rounded-[10px] border border-warn/50 p-4">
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
          <div className="space-y-3">
            <Button variant="primary" icon={running ? "pause" : "play"} disabled={finished || waiting} onClick={() => setRunning((r) => !r)}>
              {cursor === 0 ? "Start the session" : running ? "Pause the stream" : "Resume the stream"}
            </Button>
            <Button variant="ghost" icon="step" disabled={finished || waiting} onClick={() => setCursor((c) => c + 1)}>
              Next event
            </Button>
            {finished && (
              <Feedback tone="ok" title="Run complete.">
                {choice === "approve" ? "You approved the one consequential change; the reviewer agent caught two mistakes." : "You kept a human gate on production; the reviewer agent still caught two mistakes."}
              </Feedback>
            )}
          </div>
        </div>
      </section>

      {/* Relations */}
      <section aria-labelledby="mas-rel" className="border-t hairline pt-8">
        <div className="flex flex-wrap items-center gap-2">
          <h3 id="mas-rel" className="font-display text-2xl text-ivory">3 · Around the agent</h3>
          <SimLabel kind="course" compact />
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {RELATIONS.map((r) => {
            const a = answers[r.id];
            return (
              <div key={r.id} className="rounded-[12px] border hairline bg-ink-950 p-4">
                <p className="text-ivory">{r.text}</p>
                <ChoiceChips<PlatformPiece>
                  className="mt-3"
                  legend={`Platform piece for: ${r.text}`}
                  hideLegend
                  value={a ?? null}
                  onChange={(v) => setAnswers((x) => ({ ...x, [r.id]: v }))}
                  options={(Object.keys(PIECES) as PlatformPiece[]).map((p) => ({ value: p, label: PIECES[p] }))}
                />
                {a && <p className={a === r.answer ? "mt-2 text-xs text-ok" : "mt-2 text-xs text-bad"}>{a === r.answer ? "That's its role." : "Not quite — what is this piece actually for?"}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <Checklist
        items={[
          { label: "Explore all four parts", done: COMPONENT_ORDER.every((c) => explored.includes(c)) },
          { label: "Handle the permission request", done: choice !== null },
          { label: "See the run complete", done: finished },
          { label: "Match the platform pieces", done: matched },
        ]}
      />
    </div>
  );
}
