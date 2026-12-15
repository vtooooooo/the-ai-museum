"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { day, useDay } from "@/lib/day/store";
import { dietOf, morningOf, workoutOf } from "@/lib/day/state";
import { recap } from "@/lib/day/recap";
import { ACCESS, ACTIVITIES, APPROVALS, buildRoutine, type AccessId, type ActivityId, type ApprovalId } from "@/sim/routine";
import { DIETS } from "@/sim/kitchen";
import { fmtTime } from "@/sim/text";
import { Go, Note, Quiet, Says, type ExhibitProps } from "./kit";

/* 1 — Look back at your day */
export function E1({ onDone }: ExhibitProps) {
  const d = useDay();
  const lines = recap(d);
  const [at, setAt] = useState(d.g10?.reviewed ? lines.length : 1);
  const done = at >= lines.length;
  return (
    <div className="space-y-8">
      <ol className="max-w-2xl space-y-4" data-recap>
        {lines.slice(0, at).map((l) => (
          <li key={l.time} className="grid animate-rise grid-cols-[5.5rem_1fr] gap-3">
            <span className="font-mono text-sm text-accent">{l.time}</span>
            <span className={l.real ? "text-ivory" : "text-ivory-mute"}>{l.text}</span>
          </li>
        ))}
      </ol>
      {!done ? (
        <Go onClick={() => setAt((n) => n + 1)}>Next moment</Go>
      ) : (
        !d.g10?.reviewed && (
          <Go
            onClick={() => {
              day.set("g10", { reviewed: true });
              onDone();
            }}
          >
            That was my day
          </Go>
        )
      )}
      {d.g10?.reviewed && <Note>{lines.filter((l) => l.real).length} of 9 moments used AI today.</Note>}
    </div>
  );
}

/* 2 — What worked for you? */
export function E2({ onDone }: ExhibitProps) {
  const g = useDay().g10;
  const [keep, setKeep] = useState<Record<string, boolean>>(g?.keep ?? {});
  const kept = (Object.keys(ACTIVITIES) as ActivityId[]).filter((a) => keep[a] !== false);
  return (
    <div className="space-y-8">
      <ul className="max-w-2xl divide-y divide-line/50 border-y border-line/50">
        {(Object.keys(ACTIVITIES) as ActivityId[]).map((a) => {
          const on = keep[a] !== false;
          return (
            <li key={a} className="flex items-center justify-between gap-4 py-2">
              <span className={on ? "text-ivory" : "text-ivory-mute line-through"}>
                <span className="mr-3 font-mono text-xs text-ivory-mute">{ACTIVITIES[a].time}</span>
                {ACTIVITIES[a].label}
              </span>
              <button type="button" role="switch" aria-checked={on} aria-label={`Keep: ${ACTIVITIES[a].label}`} onClick={() => setKeep((k) => ({ ...k, [a]: !on }))} className={cn("h-7 w-12 shrink-0 rounded-full border p-0.5 transition-colors", on ? "border-accent bg-accent-soft" : "border-line")}>
                <span className={cn("block h-5 w-5 rounded-full transition-transform", on ? "translate-x-5 bg-accent" : "bg-ivory-mute")} />
              </button>
            </li>
          );
        })}
      </ul>
      <Go
        onClick={() => {
          day.set("g10", { keep, routine: undefined, final: false });
          onDone();
        }}
      >
        Keep these for tomorrow
      </Go>
      {g?.keep && <Says>Tomorrow: AI helps with {kept.length} things. You do the other {8 - kept.length} yourself — you can add them back once they prove useful.</Says>}
    </div>
  );
}

/* 3 — Set your boundaries */
const SAVED = [
  { id: "habits", label: "Your morning habits" },
  { id: "diet", label: "Your diet" },
  { id: "wardrobe", label: "Your wardrobe" },
  { id: "skill", label: "Your cooking skill" },
] as const;

function Switch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <li className="flex items-center justify-between gap-4 py-2">
      <span className="text-ivory">{label}</span>
      <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onToggle} className={cn("h-7 w-12 shrink-0 rounded-full border p-0.5", on ? "border-accent bg-accent-soft" : "border-line")}>
        <span className={cn("block h-5 w-5 rounded-full transition-transform", on ? "translate-x-5 bg-accent" : "bg-ivory-mute")} />
      </button>
    </li>
  );
}

export function E3({ onDone }: ExhibitProps) {
  const g = useDay().g10;
  const [access, setAccess] = useState<Record<string, boolean>>(g?.access ?? {});
  const [approval, setApproval] = useState<Record<string, boolean>>(g?.approval ?? {});
  const [forget, setForget] = useState<string[]>(g?.forget ?? []);
  return (
    <div className="space-y-10">
      <div className="grid gap-10 lg:grid-cols-3">
        <section aria-label="AI may see">
          <h2 className="text-sm text-ivory-mute">AI may see</h2>
          <ul className="mt-2 divide-y divide-line/50">
            {(Object.keys(ACCESS) as AccessId[]).map((a) => (
              <Switch key={a} on={access[a] !== false} label={ACCESS[a]} onToggle={() => setAccess((x) => ({ ...x, [a]: x[a] === false }))} />
            ))}
          </ul>
        </section>
        <section aria-label="Ask me first before">
          <h2 className="text-sm text-ivory-mute">Ask me first before</h2>
          <ul className="mt-2 divide-y divide-line/50">
            {(Object.keys(APPROVALS) as ApprovalId[]).map((a) => (
              <Switch key={a} on={approval[a] !== false} label={APPROVALS[a]} onToggle={() => setApproval((x) => ({ ...x, [a]: x[a] === false }))} />
            ))}
          </ul>
        </section>
        <section aria-label="Saved about you">
          <h2 className="text-sm text-ivory-mute">Saved about you</h2>
          <ul className="mt-2 divide-y divide-line/50">
            {SAVED.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-4 py-2">
                <span className={forget.includes(s.id) ? "text-ivory-mute line-through" : "text-ivory"}>{s.label}</span>
                <Quiet onClick={() => setForget((f) => (f.includes(s.id) ? f.filter((x) => x !== s.id) : [...f, s.id]))} aria-label={`${forget.includes(s.id) ? "Keep" : "Forget"} ${s.label.toLowerCase()}`}>
                  {forget.includes(s.id) ? "Keep" : "Forget"}
                </Quiet>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <Go
        onClick={() => {
          day.set("g10", { access, approval, forget, boundariesSaved: true, routine: undefined, final: false });
          onDone();
        }}
      >
        Save my boundaries
      </Go>
      {g?.boundariesSaved && <Says>Saved. Tomorrow&apos;s plan will follow these rules.</Says>}
    </div>
  );
}

/* 4 — Tomorrow starts here */
export function E4({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g10;
  const m = morningOf(d);
  const lines = buildRoutine(
    { keep: g?.keep ?? {}, access: g?.access ?? {}, approval: g?.approval ?? {}, forget: g?.forget ?? [] },
    {
      wake: fmtTime(m.wake),
      workStart: fmtTime(m.workStart),
      workoutMinutes: workoutOf(d).minutes,
      diet: dietOf(d).map((x) => DIETS[x].toLowerCase()),
      skillName: d.g08?.saved ? d.g08.skill?.name : undefined,
      gameMethod: d.g09?.method,
    },
  );
  const [off, setOff] = useState<string[]>([]);
  const final = lines.filter((l) => !off.includes(l.id));
  return (
    <div className="space-y-8">
      <ol className="max-w-2xl space-y-3" data-routine>
        {lines.map((l) => {
          const removed = off.includes(l.id);
          return (
            <li key={l.id} className="grid grid-cols-[5.5rem_1fr_auto] items-baseline gap-3" data-line={l.id} data-mode={l.mode}>
              <span className="font-mono text-sm text-accent">{l.time}</span>
              <span className={removed ? "text-ivory-mute line-through" : l.mode === "you" ? "text-ivory-dim" : "text-ivory"}>{l.text}</span>
              <Quiet aria-label={`${removed ? "Restore" : "Remove"}: ${ACTIVITIES[l.id].label}`} onClick={() => setOff((o) => (removed ? o.filter((x) => x !== l.id) : [...o, l.id]))}>
                {removed ? "Restore" : "Remove"}
              </Quiet>
            </li>
          );
        })}
      </ol>
      {!g?.boundariesSaved && <Note>Using the default boundaries: AI asks before anything important.</Note>}
      <Go
        onClick={() => {
          day.set("g10", { routine: final.map((l) => `${l.time} — ${l.text}`), final: true });
          onDone();
        }}
      >
        Set tomorrow&apos;s routine
      </Go>
      {g?.final && <Says>Good night. Tomorrow is planned — and you can change any of it.</Says>}
    </div>
  );
}

