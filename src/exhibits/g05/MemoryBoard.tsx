"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ExhibitPart } from "@/components/ui/ExhibitPart";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback } from "@/components/ui/Feedback";
import { Meter } from "@/components/ui/Meter";
import { SimLabel } from "@/components/ui/SimLabel";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  boardStatus,
  clear,
  compact,
  contextLevel,
  isBoardComplete,
  NOTES,
  startSession,
  work,
  type CompactFocus,
  type Session,
} from "@/sim/g05/memoryBoard";
import type { ExhibitProps } from "../types";

type LastAction = "context" | "compact" | "clear" | "work" | null;

export default function MemoryBoard({ onComplete }: ExhibitProps) {
  const [pinned, setPinned] = useState<string[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);
  const [session, setSession] = useState<Session>(startSession);
  const [focus, setFocus] = useState<CompactFocus>("notifications");
  const [last, setLast] = useState<LastAction>(null);

  const board = boardStatus(pinned);
  useCompletion(isBoardComplete(board.clean, session), onComplete);

  const undecided = NOTES.filter((n) => !pinned.includes(n.id) && !rejected.includes(n.id));
  const level = contextLevel(session.used);

  function pin(id: string) {
    setPinned((p) => [...p, id]);
  }
  function reject(id: string) {
    setRejected((r) => [...r, id]);
  }
  function unpin(id: string) {
    setPinned((p) => p.filter((x) => x !== id));
    setRejected((r) => r.filter((x) => x !== id));
  }

  const pinnedNotes = NOTES.filter((n) => pinned.includes(n.id));

  return (
    <div>
      <Checklist
        items={[
          { label: "Pin at least four useful notes", done: board.goodPinned >= 4 },
          { label: "Keep vague and noisy notes off", done: board.badPinned.length === 0 && pinned.length > 0 },
          { label: "Compact the session", done: session.compacted },
          { label: "Start a fresh session", done: session.cleared },
        ]}
      />

      <ExhibitPart
        number={1}
        title="Pin the project board"
        intro="Alex’s notes. Pin what Atlas should know at the start of every session; discard the rest."
        className="mt-10"
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <ul className="divide-y divide-line/60">
              {undecided.map((n) => (
                <li key={n.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 first:pt-0">
                  <p className="min-w-0 basis-full text-ivory sm:basis-auto sm:flex-1">{n.text}</p>
                  <div className="flex gap-2">
                    <Button variant="secondary" icon="plus" onClick={() => pin(n.id)} aria-label={`Pin: ${n.text}`}>Pin</Button>
                    <Button variant="quiet" icon="cross" onClick={() => reject(n.id)} aria-label={`Discard: ${n.text}`}>Discard</Button>
                  </div>
                </li>
              ))}
              {undecided.length === 0 && <li className="py-3 text-ivory-mute">Every note has been sorted.</li>}
            </ul>
            {rejected.length > 0 && (
              <p className="mt-4 text-xs text-ivory-mute">
                Discarded (select to bring back):{" "}
                {NOTES.filter((n) => rejected.includes(n.id)).map((n) => (
                  <button key={n.id} type="button" className="mr-2 underline underline-offset-2 hover:text-ivory" onClick={() => unpin(n.id)}>{n.text.slice(0, 24)}…</button>
                ))}
              </p>
            )}
          </div>

          {/* The board: the one object on the table */}
          <div className="self-start rounded-[6px] bg-ivory/[0.045] p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] sm:p-8 lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <p className="font-mono text-sm text-accent">CLAUDE.md</p>
              <span className="font-mono text-xs text-ivory-mute">{board.lines} line{board.lines === 1 ? "" : "s"}</span>
            </div>
            <ul className="mt-4 divide-y divide-line/50" aria-label="Pinned project instructions">
              {pinnedNotes.map((n) => (
                <li key={n.id} className={cn("py-3 text-sm", !n.good && "border-l-2 border-bad/70 pl-3")}>
                  <p className="font-mono text-ivory">{n.text}</p>
                  <p className={cn("mt-1 text-xs", n.good ? "text-ivory-mute" : "text-bad")}>{n.why}</p>
                  <button type="button" onClick={() => unpin(n.id)} className="mt-1 inline-flex min-h-8 items-center text-xs text-ivory-mute underline underline-offset-2 hover:text-ivory" aria-label={`Unpin: ${n.text}`}>Unpin</button>
                </li>
              ))}
              {pinnedNotes.length === 0 && <li className="py-3 text-sm text-ivory-mute">Nothing pinned yet.</li>}
            </ul>
          </div>
        </div>

        {board.badPinned.length > 0 && (
          <Feedback className="mt-8" tone="bad" title="The board has noise on it">Unpin anything vague, irrelevant or bulky. Instructions should be concise, specific and checkable.</Feedback>
        )}
        {board.clean && <Feedback className="mt-8" tone="ok" title="A clean board">Concise, specific, verifiable — and loaded in every session.</Feedback>}
      </ExhibitPart>

      <ExhibitPart
        number={2}
        title="Keep a long session healthy"
        intro="Keep working until the session fills, then check, compact and clear it."
        ready={board.clean}
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-6">
            <div className="flex justify-end"><SimLabel kind="course" compact /></div>
            <Meter label="Context used" value={session.used} max={100} valueText={`${session.used}%`} tone={level === "ok" ? "accent" : level === "warn" ? "warn" : "bad"} />
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" icon="play" onClick={() => { setSession((s) => work(s)); setLast("work"); }}>Keep working</Button>
              <Button variant="ghost" onClick={() => setLast("context")}><span className="font-mono">/context</span></Button>
              <Button variant="ghost" onClick={() => { setSession((s) => compact(s, focus)); setLast("compact"); }}><span className="font-mono">/compact</span></Button>
              <Button variant="ghost" onClick={() => { setSession((s) => clear(s)); setLast("clear"); }}><span className="font-mono">/clear</span></Button>
            </div>
            <ChoiceChips<CompactFocus>
              legend="Compaction focus"
              value={focus}
              onChange={setFocus}
              options={[
                { value: "notifications", label: "Keep the notification decisions" },
                { value: "none", label: "No focus" },
              ]}
            />
            <div aria-live="polite">
              {last === "context" && (
                <Feedback tone="info" title={`Context: ${session.used}% used`}>
                  Project board ~4% · conversation ~{Math.max(0, session.used - 4)}%. {level !== "ok" ? "Getting full — details from early on are at risk." : "Plenty of room."}
                </Feedback>
              )}
              {last === "work" && level !== "ok" && (
                <Feedback tone="warn" title="The session is getting crowded">Compact it with a focus, or start fresh once the work is saved.</Feedback>
              )}
              {last === "compact" && (
                <Feedback tone="ok" title="Compacted">
                  The conversation was summarised to free space. {focus === "notifications" ? "Your focus kept the notification decisions in detail." : "Without a focus, the summary kept only the gist."}
                </Feedback>
              )}
              {last === "clear" && (
                <Feedback tone="info" title="Fresh session">
                  The conversation is gone. The project board (CLAUDE.md) loads again automatically — {pinnedNotes.length} pinned note(s) carried over.
                </Feedback>
              )}
            </div>
          </div>
          <div className="border-line/70 lg:border-l lg:pl-8">
            <p className="eyebrow">In Atlas&rsquo;s mind now</p>
            <p className="mt-4 text-xs text-ivory-mute">Always loaded</p>
            <p className="font-mono text-sm text-accent">CLAUDE.md · {pinnedNotes.length} notes</p>
            <p className="mt-4 text-xs text-ivory-mute">This conversation</p>
            <ul className="mt-1 space-y-1 text-sm text-ivory-dim">
              {session.remembers.map((r) => <li key={r}>· {r}</li>)}
              {session.remembers.length === 0 && <li className="text-ivory-mute">Nothing yet — press “Keep working”.</li>}
            </ul>
          </div>
        </div>
      </ExhibitPart>
    </div>
  );
}
