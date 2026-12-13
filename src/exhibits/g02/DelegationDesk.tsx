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
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
        {/* The desk: one task card at a time */}
        <div className="rounded-[16px] border hairline bg-[radial-gradient(80%_70%_at_50%_0%,var(--accent-soft),transparent)] p-5 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow">The desk · {TASKS.length - remaining.length} of {TASKS.length} dealt</p>
            {remaining.length > 0 && <span className="font-mono text-xs text-ivory-mute">{remaining.length} in the pile</span>}
          </div>
          {task ? (
            <div key={task.id} className="animate-rise mx-auto mt-6 max-w-xl rounded-[12px] border border-accent/50 bg-ink-850 p-6 shadow-[0_20px_60px_-30px_var(--accent)]">
              <span className="eyebrow text-accent">{TAG_LABEL[task.tag]}</span>
              <h3 className="mt-2 font-display text-2xl leading-snug text-ivory" aria-live="polite">
                {task.title}
              </h3>
              <p className="mt-2 text-sm text-ivory-dim">{task.detail}</p>
            </div>
          ) : (
            <div className="mx-auto mt-6 max-w-xl rounded-[12px] border border-dashed border-line p-6 text-center text-ivory-dim">
              Every task is dealt. Review the trays below, then check your desk.
            </div>
          )}
          <div className="mt-6 grid gap-3 sm:grid-cols-3" role="group" aria-label={task ? `Deal “${task.title}” to a tray` : "Trays"}>
            {TRAY_ORDER.map((tray) => (
              <button
                key={tray}
                type="button"
                disabled={!task}
                onClick={() => deal(tray)}
                aria-label={task ? `Deal to ${TRAYS[tray].name}` : TRAYS[tray].name}
                className="flex min-h-24 flex-col items-start gap-2 rounded-[12px] border border-line bg-ink-900 p-4 text-left transition-colors enabled:hover:border-accent enabled:hover:bg-accent-soft disabled:opacity-50"
              >
                <TrayGlyph tray={tray} />
                <span className="font-medium text-ivory">{TRAYS[tray].name}</span>
                <span className="text-xs text-ivory-mute">{TRAYS[tray].hint}</span>
              </button>
            ))}
          </div>
        </div>
        <aside className="space-y-4">
          <Checklist
            items={[
              { label: "Deal all eight tasks", done: judged.allPlaced },
              { label: "No unsafe delegation", done: checked && judged.allPlaced && judged.unsafe === 0 },
            ]}
          />
          <p className="text-sm text-ivory-mute">
            Changed your mind? Select any dealt task in the trays to pick it up again.
          </p>
        </aside>
      </div>

      {/* The trays */}
      <div className="grid gap-4 md:grid-cols-3">
        {TRAY_ORDER.map((tray) => {
          const inTray = TASKS.filter((t) => placement[t.id] === tray);
          return (
            <section key={tray} aria-label={`${TRAYS[tray].name} tray`} className="rounded-[12px] border hairline bg-ink-950/70 p-4">
              <div className="flex items-center gap-3">
                <TrayGlyph tray={tray} />
                <h4 className="font-display text-lg text-ivory">{TRAYS[tray].name}</h4>
                <span className="ml-auto font-mono text-xs text-ivory-mute">{inTray.length}</span>
              </div>
              <ul className="mt-3 space-y-2">
                {inTray.map((t) => {
                  const r = judged.results.find((x) => x.id === t.id)!;
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => setCurrent(t.id)}
                        aria-label={`${t.title}. In ${TRAYS[tray].name}.${checked ? ` ${r.rating === "unsafe" ? "Unsafe" : r.rating === "best" ? "Best choice" : "Acceptable"}.` : ""} Select to re-deal.`}
                        className={cn(
                          "w-full rounded-[8px] border px-3 py-2 text-left text-sm transition-colors",
                          current === t.id ? "border-accent bg-accent-soft text-ivory" : "border-line text-ivory-dim hover:text-ivory",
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
              </ul>
            </section>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary" disabled={!judged.allPlaced} onClick={() => setChecked(true)}>
          Check my desk
        </Button>
        {!judged.allPlaced && <span className="text-sm text-ivory-mute">Deal every task first.</span>}
      </div>
      {checked && (
        <Feedback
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
