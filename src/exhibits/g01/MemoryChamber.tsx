"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { Feedback } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { Toggle } from "@/components/ui/Toggle";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  answer,
  applyStrategy,
  attentionAt,
  CAPACITY,
  isMemoryComplete,
  isOverflowing,
  ITEM_BY_ID,
  ITEMS,
  load,
  QUESTION,
  STRATEGIES,
  tokensOf,
  unload,
  used,
  type Answer,
  type ItemId,
  type Loaded,
  type Strategy,
} from "@/sim/g01/memory";
import type { ExhibitProps } from "../types";

const KIND_STYLE: Record<string, string> = {
  instruction: "bg-brass",
  document: "bg-accent",
  message: "bg-info",
};

const fmt = (n: number) => n.toLocaleString("en-GB");

export default function MemoryChamber({ onComplete }: ExhibitProps) {
  const [context, setContext] = useState<Loaded[]>([]);
  const [beforeStrategy, setBeforeStrategy] = useState<Loaded[] | null>(null);
  const [applied, setApplied] = useState<{ strategy: Strategy; removed: ItemId[] } | null>(null);
  const [overflowed, setOverflowed] = useState(false);
  const [tried, setTried] = useState<Strategy[]>([]);
  const [reply, setReply] = useState<Answer | null>(null);
  const [asked, setAsked] = useState(false);
  const [showAttention, setShowAttention] = useState(false);

  const total = used(context);
  const over = isOverflowing(context);
  const scale = Math.max(CAPACITY, total);
  useCompletion(isMemoryComplete({ overflowed, strategiesTried: tried, asked }), onComplete);

  function change(next: Loaded[]) {
    setContext(next);
    setReply(null);
    if (isOverflowing(next)) setOverflowed(true);
  }

  function toggleItem(id: ItemId) {
    if (applied) return;
    change(context.some((e) => e.id === id) ? unload(context, id) : load(context, id));
  }

  function strategy(s: Strategy) {
    const base = beforeStrategy ?? context;
    const result = applyStrategy(base, s);
    setBeforeStrategy(base);
    setApplied({ strategy: s, removed: result.removed });
    setTried((t) => (t.includes(s) ? t : [...t, s]));
    change(result.context);
  }

  function undoStrategy() {
    if (!beforeStrategy) return;
    change(beforeStrategy);
    setBeforeStrategy(null);
    setApplied(null);
  }

  function ask() {
    setReply(answer(context));
    setAsked(true);
  }

  const manualIndex = context.findIndex((e) => e.id === "manual");
  // Position of the torque fact (section 7 of 12 in the manual) along the whole context, 0..1.
  let factPos: number | null = null;
  if (manualIndex >= 0 && context[manualIndex]?.form === "full") {
    const before = context.slice(0, manualIndex).reduce((s, e) => s + tokensOf(e), 0);
    factPos = (before + tokensOf(context[manualIndex]!) * (6.5 / 12)) / Math.max(total, 1);
  }

  return (
    <div className="space-y-14">
      <Checklist
        items={[
          { label: "Overflow the context window", done: overflowed },
          { label: "Try one way of making room", done: tried.length >= 1 },
          { label: "Try a second, different way", done: tried.length >= 2 },
          { label: "Ask Atlas the question", done: asked },
        ]}
      />
      <div>
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl text-ivory">Atlas&rsquo;s working memory</h2>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <SimLabel kind="illustrative" compact />
              <Toggle
                inline
                label="Attention sketch"
                description="Illustrative primacy–recency tendency"
                checked={showAttention}
                onChange={setShowAttention}
              />
            </div>
          </div>

          {/* The vessel */}
          <div className="mt-5">
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-ivory-dim">Context window</span>
              <span className={cn("font-mono", over ? "text-bad" : "text-ivory")} aria-live="polite">
                {fmt(total)} / {fmt(CAPACITY)} tokens{over ? ` — ${fmt(total - CAPACITY)} over` : ""}
              </span>
            </div>
            <div className="relative mt-2">
              {showAttention && total > 0 && (
                <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="mb-1 h-14 w-full" role="img" aria-label="Illustrative attention sketch: higher at the start and end of the context, lower in the middle.">
                  <path
                    d={`M0 ${30 - attentionAt(0) * 28} ${Array.from({ length: 21 }, (_, i) => `L${(i / 20) * 100 * Math.min(1, total / scale)} ${30 - attentionAt(i / 20) * 28}`).join(" ")}`}
                    fill="none"
                    stroke="var(--color-ivory-dim)"
                    strokeWidth="0.8"
                    vectorEffect="non-scaling-stroke"
                  />
                  {factPos !== null && (
                    <line x1={factPos * 100 * Math.min(1, total / scale)} x2={factPos * 100 * Math.min(1, total / scale)} y1="0" y2="30" stroke="var(--color-warn)" strokeDasharray="1 1" vectorEffect="non-scaling-stroke" />
                  )}
                </svg>
              )}
              <div
                className="relative flex h-24 overflow-hidden rounded-[8px] bg-ivory/[0.04]"
                role="img"
                aria-label={`Context contents: ${context.length === 0 ? "empty" : context.map((e) => `${ITEM_BY_ID[e.id].title}${e.form !== "full" ? ` (${e.form})` : ""}, ${fmt(tokensOf(e))} tokens`).join("; ")}`}
              >
                {context.map((e) => {
                  const item = ITEM_BY_ID[e.id];
                  return (
                    <div
                      key={e.id}
                      className={cn(
                        "relative flex h-full items-end overflow-hidden border-r border-ink-950 px-1.5 pb-1.5 transition-[width] duration-500",
                        KIND_STYLE[item.kind],
                        e.form !== "full" && "opacity-70 [background-image:repeating-linear-gradient(135deg,transparent_0_6px,rgba(14,13,12,.35)_6px_8px)]",
                      )}
                      style={{ width: `${(tokensOf(e) / scale) * 100}%` }}
                      title={`${item.title} · ${fmt(tokensOf(e))}`}
                    >
                      <span className="truncate text-[11px] font-semibold leading-tight text-ink-950">{item.title}</span>
                    </div>
                  );
                })}
                {/* capacity marker */}
                <div className="pointer-events-none absolute inset-y-0 border-r-2 border-dashed border-ivory" style={{ left: `${(CAPACITY / scale) * 100}%` }} />
                {over && (
                  <div
                    className="pointer-events-none absolute inset-y-0 right-0 bg-bad/30 [background-image:repeating-linear-gradient(45deg,transparent_0_5px,rgba(238,133,116,.5)_5px_7px)]"
                    style={{ width: `${((total - CAPACITY) / scale) * 100}%` }}
                  />
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-ivory-mute">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-brass" /> Instructions</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-accent" /> Documents</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-info" /> Messages</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-ivory-mute [background-image:repeating-linear-gradient(135deg,transparent_0_2px,#0E0D0C_2px_3px)]" /> Condensed</span>
              </div>
            </div>
          </div>

          {/* The shelf of material */}
          <div className="mt-12">
            <p className="eyebrow mb-3">Maya&rsquo;s material · load in any order</p>
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {ITEMS.map((item) => {
                const inCtx = context.find((e) => e.id === item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      disabled={applied !== null}
                      aria-pressed={!!inCtx}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-[8px] px-3 py-3 text-left transition-colors disabled:cursor-not-allowed",
                        inCtx ? "bg-accent-soft" : "hover:bg-ivory/[0.04]",
                        applied && "opacity-60",
                      )}
                    >
                      <span className={cn("mt-1 h-3 w-3 shrink-0 rounded-sm", KIND_STYLE[item.kind])} aria-hidden="true" />
                      <span className="flex-1">
                        <span className="flex justify-between gap-2 text-sm font-medium text-ivory">
                          {item.title}
                          <span className="font-mono text-xs text-ivory-mute">{fmt(item.tokens)}</span>
                        </span>
                        <span className="mt-0.5 block text-xs text-ivory-mute">{item.description}</span>
                        <span className="mt-1 block text-xs text-accent">{inCtx ? (inCtx.form === "full" ? "Loaded — select to remove" : `In context as ${inCtx.form}`) : "Load into context"}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

      </div>

      {/* Strategies */}
      {(over || applied) && (
        <section aria-labelledby="mc-strategies" className="animate-rise border-t hairline pt-10">
          <h2 id="mc-strategies" className="font-display text-2xl text-accent">
            {applied ? `Strategy applied: ${STRATEGIES[applied.strategy].name}` : "It doesn't fit. How should Atlas make room?"}
          </h2>
          {applied ? (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-ivory-dim">
                {applied.removed.length > 0
                  ? `Removed from context: ${applied.removed.map((id) => ITEM_BY_ID[id].title).join(", ")}.`
                  : applied.strategy === "summarise"
                    ? "Every document is now a short summary."
                    : "Nothing removed."}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="ghost" icon="reset" onClick={undoStrategy}>
                  Undo and try another way
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid gap-x-8 gap-y-2 md:grid-cols-3">
              {(Object.keys(STRATEGIES) as Strategy[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => strategy(s)}
                  className="group rounded-[8px] border-l-2 border-accent/40 py-2 pl-4 pr-2 text-left transition-colors hover:border-accent hover:bg-ivory/[0.03]"
                >
                  <span className="block font-medium text-ivory group-hover:text-accent">{STRATEGIES[s].name}</span>
                  <span className="mt-1 block text-sm text-ivory-mute">{STRATEGIES[s].description}</span>
                  {tried.includes(s) && <span className="mt-2 block text-xs text-accent">Tried</span>}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* The question */}
      <section aria-labelledby="mc-ask" className="border-t hairline pt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Maya asks</p>
            <h2 id="mc-ask" className="mt-2 font-display text-2xl text-ivory">“{QUESTION}”</h2>
          </div>
          <Button variant="primary" onClick={ask} disabled={context.length === 0}>
            Ask Atlas
          </Button>
        </div>
        {reply && (
          <div className="mt-4 space-y-3" aria-live="polite">
            {reply.quality !== "blocked" && (
              <p className="border-l-2 border-accent/60 pl-5 text-lg text-ivory">
                <span className="font-semibold text-accent">Atlas:</span> {reply.reply}
              </p>
            )}
            <Feedback
              tone={reply.quality === "correct-cited" ? "ok" : reply.quality === "blocked" || reply.quality === "missing" ? "bad" : "warn"}
              title={
                {
                  "correct-cited": "Correct, with its source",
                  "correct-uncited": "Correct — but the rules were lost",
                  "correct-at-risk": "Correct — this time",
                  vague: "Detail lost in compression",
                  missing: "The answer isn't in context",
                  blocked: "Over capacity",
                }[reply.quality]
              }
            >
              {reply.explanation}
            </Feedback>
          </div>
        )}
      </section>
    </div>
  );
}
