"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Milestone } from "@/content/timeline";
import { cn } from "@/lib/cn";

/**
 * Horizontal, keyboard-navigable timeline (WAI-ARIA tabs pattern) on wide screens;
 * a quiet vertical list on small screens. Motion is CSS-only and switched off under
 * prefers-reduced-motion by the global rule.
 */
export function EvolutionTimeline({ milestones }: { milestones: readonly Milestone[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  const current = milestones[active]!;
  const last = milestones.length - 1;

  function select(i: number) {
    setActive(i);
    tabs.current[i]?.focus();
  }

  function onKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const map: Record<string, number> = {
      ArrowRight: Math.min(last, i + 1),
      ArrowLeft: Math.max(0, i - 1),
      Home: 0,
      End: last,
    };
    const to = map[e.key];
    if (to === undefined) return;
    e.preventDefault();
    select(to);
  }

  return (
    <>
      {/* Wide screens: interactive horizontal timeline */}
      <div className="hidden md:block" data-timeline="horizontal">
        <div role="tablist" aria-label="Milestones" className="relative grid" style={{ gridTemplateColumns: `repeat(${milestones.length}, minmax(0, 1fr))` }}>
          {/* the line */}
          <span aria-hidden="true" className="pointer-events-none absolute left-0 right-0 top-[5.25rem] h-px bg-line" />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-[5.25rem] h-px bg-brass transition-[width] duration-700 ease-[var(--ease-museum)]"
            style={{ width: `${((active + 0.5) / milestones.length) * 100}%` }}
          />
          {milestones.map((m, i) => {
            const selected = i === active;
            return (
              <button
                key={m.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${base}-tab-${m.id}`}
                aria-selected={selected}
                aria-controls={`${base}-panel`}
                tabIndex={selected ? 0 : -1}
                data-milestone={m.id}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
                className="group flex flex-col items-center gap-0 rounded-[10px] pb-2 pt-2 text-center"
              >
                <span
                  className={cn(
                    "font-display text-4xl tabular-nums tracking-tight transition-colors duration-300 lg:text-5xl",
                    selected ? "text-ivory" : i < active ? "text-ivory-dim" : "text-ivory-mute group-hover:text-ivory-dim",
                  )}
                >
                  {m.year}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-5 block h-3 w-3 rounded-full border transition-all duration-300",
                    selected ? "scale-125 border-brass bg-brass" : i < active ? "border-brass bg-ink-950" : "border-line bg-ink-950 group-hover:border-ivory-mute",
                  )}
                />
                <span className={cn("mt-4 text-sm transition-colors", selected ? "text-brass" : "text-ivory-mute")}>{m.title}</span>
              </button>
            );
          })}
        </div>

        <div
          id={`${base}-panel`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${current.id}`}
          className="mx-auto mt-14 min-h-[9rem] max-w-2xl text-center"
        >
          <div key={current.id} className="animate-rise">
            <p className="font-display text-3xl text-ivory lg:text-4xl">{current.title}</p>
            <p className="mt-4 text-lg text-ivory-dim">{current.line}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2">
          <button type="button" aria-label="Earlier milestone" onClick={() => setActive(Math.max(0, active - 1))} disabled={active === 0} className="min-h-11 rounded-full px-4 text-sm text-ivory-mute hover:text-ivory disabled:opacity-30">
            ← Earlier
          </button>
          <span className="font-mono text-xs text-ivory-mute" aria-hidden="true">
            {active + 1} / {milestones.length}
          </span>
          <button type="button" aria-label="Later milestone" onClick={() => setActive(Math.min(last, active + 1))} disabled={active === last} className="min-h-11 rounded-full px-4 text-sm text-ivory-mute hover:text-ivory disabled:opacity-30">
            Later →
          </button>
        </div>
        <p className="sr-only">Use the left and right arrow keys to move between milestones.</p>
      </div>

      {/* Small screens: the whole story, read top to bottom */}
      <ol className="relative space-y-10 border-l border-line pl-7 md:hidden" data-timeline="vertical">
        {milestones.map((m) => (
          <li key={m.id} className="relative">
            <span aria-hidden="true" className="absolute -left-[2.06rem] top-3 h-2.5 w-2.5 rounded-full border border-brass bg-ink-950" />
            <p className="font-display text-4xl tabular-nums text-ivory">{m.year}</p>
            <p className="mt-1 font-display text-xl text-brass">{m.title}</p>
            <p className="mt-2 text-ivory-dim">{m.line}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
