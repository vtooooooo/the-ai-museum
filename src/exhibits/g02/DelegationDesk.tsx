"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { CharacterGlyph } from "@/components/museum/CharacterGlyph";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import { judgeDesk, TASKS, TRAYS, type Tray } from "@/sim/g02/delegation";
import type { ExhibitProps } from "../types";

const TRAY_ORDER: Tray[] = ["human", "together", "atlas"];

const TAG_LABEL: Record<string, string> = {
  repetitive: "Repetitive",
  judgment: "Judgment call",
  confidential: "Confidential data",
  implementation: "Implementation",
  safety: "Safety-critical",
  people: "Affects people",
};

function TrayGlyph({ tray }: { tray: Tray }) {
  if (tray === "human") return <CharacterGlyph id="maya" size={30} />;
  if (tray === "atlas") return <CharacterGlyph id="atlas" size={30} atlasLevel={2} />;
  return (
    <span className="flex -space-x-2">
      <CharacterGlyph id="alex" size={30} />
      <CharacterGlyph id="atlas" size={30} atlasLevel={2} />
    </span>
  );
}

export default function DelegationDesk({ onComplete }: ExhibitProps) {
  const [placement, setPlacement] = useState<Record<string, Tray | undefined>>({});
  const [current, setCurrent] = useState<string | null>(TASKS[0]!.id);
  const [checked, setChecked] = useState(false);

  const judged = judgeDesk(placement);
  useCompletion(checked && judged.passed, onComplete);

  const task = TASKS.find((t) => t.id === current);
  const remaining = TASKS.filter((t) => !placement[t.id]);

  function deal(tray: Tray) {
    if (!task) return;
    const next = { ...placement, [task.id]: tray };
    setPlacement(next);
    setChecked(false);
    const nextTask = TASKS.find((t) => !next[t.id]);
    setCurrent(nextTask ? nextTask.id : null);
  }

  return (
    <div>
      <Checklist
        items={[
          { label: "Deal all eight tasks", done: judged.allPlaced },
          { label: "No unsafe delegation", done: checked && judged.allPlaced && judged.unsafe === 0 },
        ]}
      />

      {/* The desk: one task at a time */}
      <section aria-label="The desk" className="mt-10">
        <div className="flex items-baseline justify-between gap-3">
          <p className="eyebrow">The desk · {TASKS.length - remaining.length} of {TASKS.length} dealt</p>
          {remaining.length > 0 && <span className="font-mono text-xs text-ivory-mute">{remaining.length} in the pile</span>}
        </div>
        {task ? (
          <div key={task.id} className="animate-rise mx-auto mt-6 max-w-2xl rounded-[6px] bg-ivory/[0.045] p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] sm:p-8">
            <span className="eyebrow text-accent">{TAG_LABEL[task.tag]}</span>
            <h2 className="mt-2 font-display text-2xl leading-snug text-ivory sm:text-3xl" aria-live="polite">
              {task.title}
            </h2>
            <p className="mt-3 text-ivory-dim">{task.detail}</p>
          </div>
        ) : (
          <p className="mx-auto mt-6 max-w-2xl py-6 text-center font-display text-xl italic text-ivory-dim">
            Every task is dealt. Review the trays below, then check your desk.
          </p>
        )}
        <div className="mx-auto mt-6 grid max-w-2xl gap-2 sm:grid-cols-3" role="group" aria-label={task ? `Deal “${task.title}” to a tray` : "Trays"}>
          {TRAY_ORDER.map((tray) => (
            <button
              key={tray}
              type="button"
              disabled={!task}
              onClick={() => deal(tray)}
              aria-label={task ? `Deal to ${TRAYS[tray].name}` : TRAYS[tray].name}
              className="flex min-h-11 flex-col items-start gap-2 rounded-[10px] border border-line/70 px-4 py-3 text-left transition-colors enabled:hover:border-accent enabled:hover:bg-accent-soft disabled:opacity-40"
            >
              <TrayGlyph tray={tray} />
              <span className="font-medium text-ivory">{TRAYS[tray].name}</span>
              <span className="text-xs text-ivory-mute">{TRAYS[tray].hint}</span>
            </button>
          ))}
        </div>
      </section>

      {/* The trays */}
      <div className="mt-14 grid gap-x-8 gap-y-10 md:grid-cols-3">
        {TRAY_ORDER.map((tray) => {
          const inTray = TASKS.filter((t) => placement[t.id] === tray);
          return (
            <section key={tray} aria-label={`${TRAYS[tray].name} tray`} className="border-t hairline pt-4">
              <div className="flex items-center gap-3">
                <TrayGlyph tray={tray} />
                <h3 className="font-display text-lg text-ivory">{TRAYS[tray].name}</h3>
                <span className="ml-auto font-mono text-xs text-ivory-mute">{inTray.length}</span>
              </div>
              <ul className="mt-3 space-y-1">
                {inTray.map((t) => {
                  const r = judged.results.find((x) => x.id === t.id)!;
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => setCurrent(t.id)}
                        aria-label={`${t.title}. In ${TRAYS[tray].name}.${checked ? ` ${r.rating === "unsafe" ? "Unsafe" : r.rating === "best" ? "Best choice" : "Acceptable"}.` : ""} Select to re-deal.`}
                        className={cn(
                          "min-h-11 w-full rounded-[8px] px-3 py-2.5 text-left text-sm transition-colors",
                          current === t.id ? "bg-accent-soft text-ivory" : "text-ivory-dim hover:bg-ivory/[0.04] hover:text-ivory",
                        )}
                      >
                        {t.title}
                        {checked && (
                          <span className="mt-1.5 block">
                            <StatusPill tone={r.rating === "unsafe" ? "bad" : r.rating === "best" ? "ok" : "info"}>
                              {r.rating === "unsafe" ? "Unsafe" : r.rating === "best" ? "Best" : "Acceptable"}
                            </StatusPill>
                          </span>
                        )}
                        {checked && <span className="mt-1.5 block text-xs text-ivory-mute">{t.explanation}</span>}
                      </button>
                    </li>
                  );
                })}
                {inTray.length === 0 && <li className="px-3 py-2.5 text-sm text-ivory-mute">Empty</li>}
              </ul>
            </section>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-ivory-mute">Changed your mind? Select any dealt task to pick it up again.</p>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Button variant="primary" disabled={!judged.allPlaced} onClick={() => setChecked(true)}>
          Check my desk
        </Button>
        {!judged.allPlaced && <span className="text-sm text-ivory-mute">Deal every task first.</span>}
      </div>
      {checked && (
        <Feedback
          className="mt-6"
          tone={judged.unsafe === 0 ? "ok" : "bad"}
          title={judged.unsafe === 0 ? `Responsibly delegated — ${judged.best} of 8 in the best tray.` : `${judged.unsafe} unsafe ${judged.unsafe === 1 ? "placement" : "placements"}.`}
        >
          {judged.unsafe === 0
            ? "Nothing that needs human judgment, care or confidentiality was handed to Atlas alone."
            : "Tasks marked Unsafe hand judgment, confidential data or safety-critical work to Atlas without the right human ownership. Select them to re-deal."}
        </Feedback>
      )}
    </div>
  );
}
