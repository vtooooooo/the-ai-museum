"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { day, useDay } from "@/lib/day/store";
import { workoutTimeOf } from "@/lib/day/state";
import { fmtDuration } from "@/sim/text";
import {
  applyIntensity,
  EQUIPMENT,
  estimateMinutes,
  GOALS,
  LIBRARY,
  organiseOwn,
  PARTS,
  planWorkout,
  replacement,
  type Equip,
  type Exercise,
  type Goal,
  type Intensity,
  type Part,
  type WorkoutParams,
} from "@/sim/workout";
import { Chip, Choice, Field, Go, Note, Says, Stepper, type ExhibitProps } from "./kit";
import { Icon } from "@/components/ui/Icon";

function List({ items, actions }: { items: Exercise[]; actions?: (e: Exercise, i: number) => React.ReactNode }) {
  return (
    <ol className="max-w-2xl divide-y divide-line/50 border-y border-line/50" data-workout>
      {items.map((e, i) => (
        <li key={`${e.id}-${i}`} className="flex flex-wrap items-center justify-between gap-3 py-3" data-exercise={e.id}>
          <span>
            <span className="text-ivory">{e.name}</span>
            <span className="ml-3 font-mono text-xs text-ivory-mute">
              {e.sets} × {e.reps} · rest {e.rest}s
            </span>
          </span>
          {actions?.(e, i)}
        </li>
      ))}
    </ol>
  );
}

function paramsOf(g: ReturnType<typeof useDay>["g02"], fallbackMinutes: number): WorkoutParams {
  return { goal: g?.goal ?? "fitness", part: g?.part ?? "legs", equipment: g?.equipment ?? [], minutes: g?.minutes ?? fallbackMinutes };
}

/* 1 — Share the work */
export function E1({ onDone }: ExhibitProps) {
  const g = useDay().g02;
  const [mode, setMode] = useState<"own" | "ai" | null>(g?.mode ?? null);
  const [own, setOwn] = useState<string[]>(g?.own ?? []);
  const [text, setText] = useState("");
  const common = ["Push-ups", "Bodyweight squats", "Plank", "Dumbbell curls", "Walking lunges", "Crunches"];
  const saved = g?.mode === mode && (mode === "ai" || (g?.own?.length ?? 0) > 0);
  return (
    <div className="space-y-8">
      <Choice
        label="Who plans the workout?"
        value={mode}
        options={[
          ["own", "I'll bring my own workout"],
          ["ai", "Let AI plan it"],
        ]}
        onChange={setMode}
      />
      {mode === "own" && (
        <Field label="Your exercises">
          <div className="flex flex-wrap gap-2">
            {[...new Set([...common, ...own])].map((n) => (
              <Chip key={n} on={own.includes(n)} onClick={() => setOwn((x) => (x.includes(n) ? x.filter((y) => y !== n) : [...x, n]))}>
                {n}
              </Chip>
            ))}
          </div>
          <form
            className="flex max-w-md gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const v = text.trim();
              if (v && !own.includes(v)) setOwn((x) => [...x, v]);
              setText("");
            }}
          >
            <label className="sr-only" htmlFor="own-ex">
              Add an exercise
            </label>
            <input id="own-ex" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add another…" className="min-h-11 flex-1 rounded-full border border-line bg-ink-900 px-4 text-ivory placeholder:text-ivory-mute focus:border-accent" />
            <button type="submit" className="min-h-11 rounded-full border border-line px-4 text-sm text-ivory-dim hover:text-ivory">
              Add
            </button>
          </form>
        </Field>
      )}
      <Go
        disabled={!mode || (mode === "own" && own.length === 0)}
        onClick={() => {
          day.set("g02", { mode: mode!, own, plan: undefined, edited: undefined, final: undefined, approved: false });
          onDone();
        }}
      >
        Decide
      </Go>
      {saved && <Says>{mode === "ai" ? "Got it — I'll plan your workout. You stay the judge." : `Got it — you lead with ${own.length} exercises. I'll help organise them.`}</Says>}
    </div>
  );
}

/* 2 — Make it personal */
export function E2({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g02;
  const fromMorning = workoutTimeOf(d);
  const p0 = paramsOf(g, fromMorning);
  const [goal, setGoal] = useState<Goal>(p0.goal);
  const [part, setPart] = useState<Part>(p0.part);
  const [equipment, setEquipment] = useState<Equip[]>(p0.equipment);
  const [minutes, setMinutes] = useState(p0.minutes);
  const mode = g?.mode ?? "ai";
  return (
    <div className="space-y-8">
      <Field label="Goal">
        <Choice label="Goal" value={goal} options={Object.entries(GOALS) as [Goal, string][]} onChange={setGoal} />
      </Field>
      <Field label="Body part">
        <Choice label="Body part" value={part} options={Object.entries(PARTS) as [Part, string][]} onChange={setPart} />
      </Field>
      <Field label="Equipment you have">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(EQUIPMENT) as Equip[])
            .filter((e) => e !== "none")
            .map((e) => (
              <Chip key={e} on={equipment.includes(e)} onClick={() => setEquipment((x) => (x.includes(e) ? x.filter((y) => y !== e) : [...x, e]))}>
                {EQUIPMENT[e]}
              </Chip>
            ))}
        </div>
      </Field>
      <Field label="Time">
        <div className="flex flex-wrap items-center gap-4">
          <Stepper label="Minutes" value={minutes} min={15} max={90} step={5} onChange={setMinutes} format={(v) => `${v} min`} />
          {minutes === fromMorning && <Note>From your morning schedule</Note>}
        </div>
      </Field>
      <Go
        onClick={() => {
          const p = { goal, part, equipment, minutes };
          const plan = mode === "own" ? organiseOwn(g?.own ?? [], p) : planWorkout(p);
          day.set("g02", { goal, part, equipment, minutes, plan, edited: undefined, final: undefined, approved: false });
          onDone();
        }}
      >
        {mode === "own" ? "Organise my workout" : "Plan my workout"}
      </Go>
      {g?.plan && (
        <>
          <Says>
            {mode === "own" ? "Your exercises, with sets and rest for your goal" : `${g.plan.length} exercises for your ${PARTS[g.part ?? "legs"].toLowerCase()}`} — about {fmtDuration(estimateMinutes(g.plan))}.
          </Says>
          <List items={g.plan} />
        </>
      )}
    </div>
  );
}

/* 3 — Make it better */
export function E3({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g02;
  const p = paramsOf(g, workoutTimeOf(d));
  const base = g?.edited ?? g?.plan ?? planWorkout(p);
  const [list, setList] = useState<Exercise[]>(base);
  const [edits, setEdits] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const kept = !!g?.edited;
  const btn = "flex h-10 w-10 items-center justify-center rounded-full text-ivory-dim hover:bg-ivory/[0.06] hover:text-ivory";
  return (
    <div className="space-y-8">
      <List
        items={list}
        actions={(e, i) => (
          <span className="flex">
            <button
              type="button"
              aria-label={`Swap ${e.name}`}
              className={btn}
              onClick={() => {
                const r = replacement(list, i, p);
                if (!r) {
                  setMsg(`No other ${PARTS[e.part].toLowerCase()} exercise fits your equipment and time — you could remove it instead.`);
                  return;
                }
                setList((l) => l.map((x, j) => (j === i ? r : x)));
                setEdits((n) => n + 1);
                setMsg(`Swapped ${e.name.toLowerCase()} for ${r.name.toLowerCase()} — same muscles, your equipment.`);
              }}
            >
              <Icon name="reset" size={16} />
            </button>
            <button
              type="button"
              aria-label={`Remove ${e.name}`}
              className={btn}
              disabled={list.length <= 1}
              onClick={() => {
                setList((l) => l.filter((_, j) => j !== i));
                setEdits((n) => n + 1);
                setMsg(`Removed ${e.name.toLowerCase()}.`);
              }}
            >
              <Icon name="cross" size={16} />
            </button>
          </span>
        )}
      />
      {msg && <Says>{msg}</Says>}
      <div className="flex flex-wrap items-center gap-4">
        <Go
          disabled={edits === 0 && !kept}
          onClick={() => {
            day.set("g02", { edited: list, final: undefined, approved: false });
            onDone();
          }}
        >
          Keep these changes
        </Go>
        <Note>About {fmtDuration(estimateMinutes(list))}</Note>
      </div>
    </div>
  );
}

/* 4 — Ready to go */
export function E4({ onDone }: ExhibitProps) {
  const d = useDay();
  const g = d.g02;
  const p = paramsOf(g, workoutTimeOf(d));
  const [intensity, setIntensity] = useState<Intensity>(g?.intensity ?? "normal");
  const [list, setList] = useState<Exercise[]>(g?.final ?? g?.edited ?? g?.plan ?? planWorkout(p));
  const total = estimateMinutes(list);
  const set = (i: number, patch: Partial<Exercise>) => setList((l) => l.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-8">
      <Field label="Intensity">
        <Choice
          label="Intensity"
          value={intensity}
          options={[
            ["easy", "Easy"],
            ["normal", "Normal"],
            ["hard", "Hard"],
          ]}
          onChange={(v) => {
            setList((l) => applyIntensity(l, intensity, v));
            setIntensity(v);
          }}
        />
      </Field>
      <ol className="max-w-3xl divide-y divide-line/50 border-y border-line/50">
        {list.map((e, i) => (
          <li key={`${e.id}-${i}`} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3">
            <span className="min-w-48 text-ivory">{e.name}</span>
            <span className="flex flex-wrap items-center gap-x-3 text-xs text-ivory-mute">
              <Stepper label={`Sets for ${e.name}`} value={e.sets} min={1} max={6} onChange={(v) => set(i, { sets: v })} format={(v) => `${v} sets`} />
              <Stepper label={`Reps for ${e.name}`} value={e.reps} min={4} max={25} onChange={(v) => set(i, { reps: v })} format={(v) => `${v} reps`} />
              <Stepper label={`Rest for ${e.name}`} value={e.rest} min={15} max={180} step={15} onChange={(v) => set(i, { rest: v })} format={(v) => `${v}s`} />
            </span>
          </li>
        ))}
      </ol>
      <p className={cn("text-lg", total > p.minutes ? "text-accent" : "text-ivory")} data-duration={total}>
        About {fmtDuration(total)}
        <span className="text-ivory-mute"> · you have {fmtDuration(p.minutes)}</span>
      </p>
      <Go
        onClick={() => {
          day.set("g02", { final: list, intensity, approved: true });
          onDone();
        }}
      >
        Approve my workout
      </Go>
      {g?.approved && <Says>Approved — {list.length} exercises, about {fmtDuration(estimateMinutes(g.final ?? list))}. Have a good session.</Says>}
    </div>
  );
}

export const LIB_SIZE = LIBRARY.length;
