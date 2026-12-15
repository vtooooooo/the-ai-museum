"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { day, useDay } from "@/lib/day/store";
import {
  applyVerifiedWeather,
  arrival,
  changedBlocks,
  firstRequest,
  HABITS,
  lateBy,
  planMorning,
  reviseMorning,
  timeline,
  WEATHER_APP,
  type BlockId,
  type HabitId,
  type Morning,
} from "@/sim/schedule";
import { fmtDuration, fmtTime } from "@/sim/text";
import { Ask, Chip, Choice, Field, Go, Note, Says, You, type ExhibitProps } from "./kit";

export function Schedule({ morning, changed = [], flagWeather = false, onWeather }: { morning: Morning; changed?: BlockId[]; flagWeather?: boolean; onWeather?: () => void }) {
  const late = lateBy(morning);
  return (
    <div className="max-w-2xl" data-schedule>
      <ol className="divide-y divide-line/50 border-y border-line/50">
        {timeline(morning).map((b) => {
          const isNew = changed.includes(b.id);
          return (
            <li key={b.id} className="grid grid-cols-[5.5rem_1fr_auto] items-baseline gap-3 py-3" data-block={b.id} data-changed={isNew || undefined}>
              <span className={cn("font-mono text-sm", isNew ? "text-accent" : "text-ivory-mute")}>{fmtTime(b.start)}</span>
              <span className="text-ivory">
                {b.label}
                {b.note &&
                  (onWeather ? (
                    <button type="button" onClick={onWeather} className={cn("mt-1 block text-left text-sm underline decoration-dotted underline-offset-4", flagWeather ? "text-accent" : "text-ivory-dim")} data-weather-line>
                      {b.note}
                    </button>
                  ) : (
                    <span className={cn("mt-1 block text-sm", morning.weatherVerified ? "text-ivory-dim" : "text-ivory-dim")} data-weather-line>
                      {b.note}
                    </span>
                  ))}
              </span>
              <span className={cn("font-mono text-xs", isNew ? "text-accent" : "text-ivory-mute")}>{fmtDuration(b.minutes)}</span>
            </li>
          );
        })}
      </ol>
      <p className={cn("mt-4 text-sm", late > 0 ? "text-accent" : "text-ivory-dim")} data-arrival={late > 0 ? "late" : "on-time"}>
        Arrive at work {fmtTime(arrival(morning))} · work starts {fmtTime(morning.workStart)}
        {late > 0 ? ` — ${late} min late` : ""}
      </p>
    </div>
  );
}

/* 1 — Good morning */
export function E1({ onDone }: ExhibitProps) {
  const g = useDay().g01;
  const [said, setSaid] = useState<{ you: string; ai: string } | null>(g?.request ? { you: g.request, ai: "Here's a plan for your morning." } : null);
  return (
    <div className="space-y-8">
      <Ask
        label="Ask your phone"
        placeholder="Ask your phone to plan your morning…"
        suggestions={["Plan my morning", "Plan my morning, I start work at 9:30"]}
        onAsk={(text) => {
          const r = firstRequest(text);
          setSaid({ you: text, ai: r.reply });
          if (r.ok) {
            day.set("g01", { request: text, first: r.result });
            onDone();
          }
        }}
      />
      {said && (
        <div className="space-y-4">
          <You>{said.you}</You>
          <Says>{said.ai}</Says>
        </div>
      )}
      {g?.first && <Schedule morning={g.first} />}
    </div>
  );
}

const WAKE_TIMES = [330, 345, 360, 375, 390, 405, 420, 450];
const WORK_TIMES = [450, 480, 510, 540, 570, 600, 630];

/* 2 — Make it your day */
export function E2({ onDone }: ExhibitProps) {
  const g = useDay().g01;
  const base = g?.first ?? planMorning();
  const start = g?.personal ?? base;
  const [wake, setWake] = useState(start.wake);
  const [work, setWork] = useState(start.workStart);
  const [habits, setHabits] = useState<HabitId[]>(g?.habits ?? (start.blocks.filter((b) => b.id in HABITS).map((b) => b.id) as HabitId[]));
  const [commute, setCommute] = useState(String(g?.commute ?? 45));
  const result = g?.personal;
  const changed = result ? changedBlocks(base, result) : [];
  const select = "min-h-11 rounded-full border border-line bg-ink-900 px-4 text-ivory focus:border-accent";
  return (
    <div className="space-y-8">
      <div className="grid max-w-2xl gap-6 sm:grid-cols-2">
        <label className="space-y-3">
          <span className="block text-sm text-ivory-mute">I wake up at</span>
          <select className={select} value={wake} onChange={(e) => setWake(Number(e.target.value))}>
            {WAKE_TIMES.map((t) => (
              <option key={t} value={t}>
                {fmtTime(t)}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-3">
          <span className="block text-sm text-ivory-mute">Work starts at</span>
          <select className={select} value={work} onChange={(e) => setWork(Number(e.target.value))}>
            {WORK_TIMES.map((t) => (
              <option key={t} value={t}>
                {fmtTime(t)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Field label="Every morning I…">
        <div className="flex flex-wrap gap-2">
          {(Object.keys(HABITS) as HabitId[]).map((h) => (
            <Chip key={h} on={habits.includes(h)} onClick={() => setHabits((x) => (x.includes(h) ? x.filter((y) => y !== h) : [...x, h]))}>
              {HABITS[h].label}
            </Chip>
          ))}
        </div>
      </Field>
      <Field label="Getting to work takes">
        <Choice label="Getting to work takes" value={commute} options={[["15", "15 min"], ["30", "30 min"], ["45", "45 min"], ["60", "1 hour"]]} onChange={setCommute} />
      </Field>
      <Go
        onClick={() => {
          const personal = planMorning({ wake, workStart: work, habits, commute: Number(commute) });
          day.set("g01", { personal, habits, commute: Number(commute), verified: undefined, final: undefined, approved: false });
          onDone();
        }}
      >
        Update my morning
      </Go>
      {result && (
        <>
          <Note>{changed.length ? `${changed.length} changes, marked in colour. Your workout gets ${fmtDuration(result.blocks.find((b) => b.id === "workout")?.minutes ?? 0)}.` : "Nothing needed to change."}</Note>
          <Schedule morning={result} changed={changed} />
        </>
      )}
    </div>
  );
}

/* 3 — Something isn't right */
export function E3({ onDone }: ExhibitProps) {
  const g = useDay().g01;
  const base = g?.personal ?? g?.first ?? planMorning();
  const [open, setOpen] = useState(!!g?.checked);
  const [spotted, setSpotted] = useState(!!g?.verified);
  const verified = g?.verified;
  return (
    <div className="space-y-10">
      <Schedule morning={verified ?? base} onWeather={verified ? undefined : () => setSpotted(true)} flagWeather={spotted} changed={verified ? ["commute"] : []} />
      {!verified && (
        <div className="space-y-6">
          {!open ? (
            <Go
              onClick={() => {
                setOpen(true);
                day.set("g01", { checked: true });
              }}
            >
              Open the weather app
            </Go>
          ) : (
            <div className="max-w-xs rounded-[22px] border border-line bg-ink-900 p-5" data-weather-app aria-label="Weather app (simulated)">
              <p className="text-sm text-ivory-mute">Weather · today</p>
              <p className="mt-2 font-display text-4xl text-ivory">{WEATHER_APP.tempC}°C</p>
              <p className="mt-1 text-ivory">Rain from 8:00 AM</p>
              <ol className="mt-4 grid grid-cols-4 gap-2 text-center font-mono text-xs text-ivory-dim">
                {[["6", "☁", 12], ["7", "☁", 12], ["8", "☂", 13], ["9", "☂", 13]].map(([h, s, t]) => (
                  <li key={h}>
                    {h} AM
                    <span className="block text-lg" aria-hidden="true">
                      {s}
                    </span>
                    {t}°
                  </li>
                ))}
              </ol>
            </div>
          )}
          {open && (
            <>
              {!spotted && <Note>Compare the app with your schedule. Tap the part that doesn&apos;t match.</Note>}
              {spotted && (
                <Go
                  onClick={() => {
                    day.set("g01", { verified: applyVerifiedWeather(base), final: undefined, approved: false });
                    onDone();
                  }}
                >
                  Use the weather app&apos;s forecast
                </Go>
              )}
            </>
          )}
        </div>
      )}
      {verified && <Says>Updated: rain from 8:00 AM. Take an umbrella — and the rain makes the journey {15} minutes longer.</Says>}
    </div>
  );
}

/* 4 — Take control */
export function E4({ onDone }: ExhibitProps) {
  const g = useDay().g01;
  const start = g?.final ?? g?.verified ?? applyVerifiedWeather(g?.personal ?? g?.first ?? planMorning());
  const [draft, setDraft] = useState<Morning>(start);
  const [log, setLog] = useState<{ you: string; ai: string }[]>([]);
  const [changed, setChanged] = useState<BlockId[]>([]);
  const approved = !!g?.approved;
  const late = lateBy(draft);
  return (
    <div className="space-y-8">
      <Schedule morning={draft} changed={changed} />
      {!approved && (
        <>
          <Ask
            label="Tell the assistant what to change"
            placeholder="What should change?"
            suggestions={["Make my workout shorter", "Wake me up at 5:45", "Skip the coffee"]}
            onAsk={(text) => {
              const r = reviseMorning(draft, text);
              setLog((l) => [...l, { you: text, ai: r.reply }]);
              if (r.ok) {
                setChanged(changedBlocks(draft, r.result));
                setDraft(r.result);
              }
            }}
          />
          {log.length > 0 && (
            <div className="space-y-4">
              <You>{log[log.length - 1]!.you}</You>
              <Says>{log[log.length - 1]!.ai}</Says>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-4">
            <Go
              disabled={log.length === 0}
              onClick={() => {
                day.set("g01", { final: draft, approved: true });
                onDone();
              }}
            >
              Approve my morning
            </Go>
            {log.length > 0 && late > 0 && <Note>You&apos;d still be {late} minutes late — your call.</Note>}
          </div>
        </>
      )}
      {approved && <Says>Approved. Your morning is set — {fmtDuration(draft.blocks.find((b) => b.id === "workout")?.minutes ?? 0)} for your workout.</Says>}
    </div>
  );
}
