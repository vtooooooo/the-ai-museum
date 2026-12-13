"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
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
    <div className="space-y-10">
      <section aria-labelledby="mb-part1" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_15rem]">
        <div>
          <h3 id="mb-part1" className="font-display text-2xl text-ivory">Part 1 · Pin the project board</h3>
          <p className="mt-1 text-sm text-ivory-dim">Alex&rsquo;s notes. Pin what Atlas should know at the start of every session; discard the rest.</p>
          <ul className="mt-4 space-y-2">
            {undecided.map((n) => (
              <li key={n.id} className="rounded-[10px] border border-line bg-ink-850 p-3">
                <p className="text-sm text-ivory">{n.text}</p>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" variant="secondary" icon="plus" onClick={() => pin(n.id)} aria-label={`Pin: ${n.text}`}>Pin</Button>
                  <Button size="sm" variant="ghost" icon="cross" onClick={() => reject(n.id)} aria-label={`Discard: ${n.text}`}>Discard</Button>
                </div>
              </li>
            ))}
            {undecided.length === 0 && <li className="text-sm text-ivory-mute">Every note has been sorted.</li>}
          </ul>
          {rejected.length > 0 && (
            <p className="mt-3 text-xs text-ivory-mute">
              Discarded: {NOTES.filter((n) => rejected.includes(n.id)).map((n) => (
                <button key={n.id} type="button" className="mr-2 underline underline-offset-2 hover:text-ivory" onClick={() => unpin(n.id)}>{n.text.slice(0, 24)}…</button>
              ))}
            </p>
          )}
        </div>

        {/* The cork board */}
        <div className="rounded-[14px] border-2 border-accent/40 bg-accent-soft p-4">
          <div className="flex items-center justify-between">
            <p className="font-mono text-sm text-accent">CLAUDE.md</p>
            <span className="font-mono text-xs text-ivory-mute">{board.lines} line{board.lines === 1 ? "" : "s"}</span>
          </div>
          <ul className="mt-3 space-y-2" aria-label="Pinned project instructions">
            {pinnedNotes.map((n, i) => (
              <li key={n.id} className={cn("relative rounded-[6px] bg-ink-900 p-3 text-sm text-ivory shadow-sm", i % 2 ? "rotate-[0.6deg]" : "-rotate-[0.6deg]", !n.good && "border border-bad/60")}>
                <span aria-hidden="true" className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-accent" />
                {n.text}
                <p className={cn("mt-1 text-xs", n.good ? "text-ivory-mute" : "text-bad")}>{n.why}</p>
                <button type="button" onClick={() => unpin(n.id)} className="mt-1 text-xs text-ivory-mute underline underline-offset-2 hover:text-ivory" aria-label={`Unpin: ${n.text}`}>Unpin</button>
              </li>
            ))}
            {pinnedNotes.length === 0 && <li className="text-sm text-ivory-mute">Nothing pinned yet.</li>}
          </ul>
        </div>

        <aside className="space-y-4">
          <Checklist
            items={[
              { label: "Pin at least four useful notes", done: board.goodPinned >= 4 },
              { label: "Keep vague and noisy notes off", done: board.badPinned.length === 0 && pinned.length > 0 },
              { label: "Compact the session", done: session.compacted },
              { label: "Start a fresh session", done: session.cleared },
            ]}
          />
          {board.badPinned.length > 0 && (
            <Feedback tone="bad" title="The board has noise on it">Unpin anything vague, irrelevant or bulky. Instructions should be concise, specific and checkable.</Feedback>
          )}
          {board.clean && <Feedback tone="ok" title="A clean board">Concise, specific, verifiable — and loaded in every session.</Feedback>}
        </aside>
      </section>

      <section aria-labelledby="mb-part2" className="border-t hairline pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="mb-part2" className="font-display text-2xl text-ivory">Part 2 · Keep a long session healthy</h3>
          <SimLabel kind="course" compact />
        </div>
        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-4 rounded-[14px] border hairline bg-ink-950 p-5">
            <Meter label="Context used" value={session.used} max={100} valueText={`${session.used}%`} tone={level === "ok" ? "accent" : level === "warn" ? "warn" : "bad"} />
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" icon="play" onClick={() => { setSession((s) => work(s)); setLast("work"); }}>Keep working</Button>
              <Button size="sm" variant="ghost" onClick={() => setLast("context")}><span className="font-mono">/context</span></Button>
              <Button size="sm" variant="ghost" onClick={() => { setSession((s) => compact(s, focus)); setLast("compact"); }}><span className="font-mono">/compact</span></Button>
              <Button size="sm" variant="ghost" onClick={() => { setSession((s) => clear(s)); setLast("clear"); }}><span className="font-mono">/clear</span></Button>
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
          <div className="rounded-[14px] border hairline p-5">
            <p className="eyebrow">What Atlas has in mind right now</p>
            <p className="mt-3 text-xs text-ivory-mute">Always loaded</p>
            <p className="font-mono text-sm text-accent">CLAUDE.md · {pinnedNotes.length} notes</p>
            <p className="mt-3 text-xs text-ivory-mute">This conversation</p>
            <ul className="mt-1 space-y-1 text-sm text-ivory-dim">
              {session.remembers.map((r) => <li key={r}>· {r}</li>)}
              {session.remembers.length === 0 && <li className="text-ivory-mute">Nothing yet — press “Keep working”.</li>}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
