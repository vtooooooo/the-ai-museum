"use client";

import { useState } from "react";
import { Button, Checklist, Feedback, Icon, Meter, SimLabel } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  isShelvesComplete,
  LINE_GUIDANCE,
  loadFor,
  REQUESTS,
  SHELVES,
  shelvingVerdict,
  skillLines,
  VOLUMES,
  type RequestId,
  type ShelfId,
} from "@/sim/g08/shelves";
import type { ExhibitProps } from "../types";

const SHELF_ORDER: ShelfId[] = ["skill", "references", "scripts", "assets"];
const HOW: Record<string, string> = { always: "loaded in full", read: "read on demand", executed: "run — output only", used: "used in output" };

export default function KnowledgeShelves({ onComplete }: ExhibitProps) {
  const [placement, setPlacement] = useState<Record<string, ShelfId | undefined>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [lastRun, setLastRun] = useState<RequestId | null>(null);
  const [goodRuns, setGoodRuns] = useState<RequestId[]>([]);

  const verdict = shelvingVerdict(placement);
  const lines = skillLines(placement);
  const shelvedCorrectly = checked && verdict.allCorrect;
  useCompletion(isShelvesComplete(placement, goodRuns), onComplete);

  const selectedVol = VOLUMES.find((v) => v.id === selected);
  const cart = VOLUMES.filter((v) => !placement[v.id]);

  function shelve(shelf: ShelfId) {
    if (!selected) return;
    setPlacement((p) => ({ ...p, [selected]: shelf }));
    setSelected(null);
    setChecked(false);
    setGoodRuns([]);
    setLastRun(null);
  }

  function run(r: RequestId) {
    setLastRun(r);
    if (verdict.allCorrect) setGoodRuns((g) => (g.includes(r) ? g : [...g, r]));
  }

  const spine = (id: string) => {
    const v = VOLUMES.find((x) => x.id === id);
    if (!v) return null;
    const ok = checked ? placement[v.id] === v.shelf : null;
    return (
      <button
        key={v.id}
        type="button"
        aria-pressed={selected === v.id}
        aria-label={`Volume: ${v.title}${placement[v.id] ? `, on ${SHELVES[placement[v.id] as ShelfId].name}` : ""}${ok === true ? ", correct" : ok === false ? ", wrong shelf" : ""}`}
        onClick={() => setSelected((s) => (s === v.id ? null : v.id))}
        className={cn(
          "relative flex h-36 w-14 shrink-0 items-center justify-center rounded-t-[6px] border border-b-0 px-1 text-xs transition-all sm:w-16",
          "bg-gradient-to-b from-ink-800 to-ink-850",
          selected === v.id ? "-translate-y-2 border-accent text-ivory ring-1 ring-accent" : "border-line text-ivory-dim hover:-translate-y-1 hover:text-ivory",
          ok === true && "border-ok/70",
          ok === false && "border-bad/70",
        )}
      >
        <span className="[writing-mode:vertical-rl] rotate-180 leading-tight">{v.title}</span>
        <span aria-hidden className="absolute inset-x-1.5 top-2 h-px bg-accent/50" />
        <span aria-hidden className="absolute inset-x-1.5 bottom-3 h-px bg-accent/50" />
        {ok !== null && (
          <Icon name={ok ? "check" : "cross"} className={cn("absolute -top-5 left-1/2 -translate-x-1/2", ok ? "text-ok" : "text-bad")} />
        )}
      </button>
    );
  };

  const load = lastRun ? loadFor(placement, lastRun) : null;

  return (
    <div className="space-y-12">
      <section aria-labelledby="ks-part1">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 id="ks-part1" className="font-display text-2xl text-ivory">Part 1 · Shelve the supplier-report skill</h3>
            <p className="mt-1 max-w-2xl text-ivory-dim">
              Select a volume, then choose its shelf. Keep SKILL.md for essentials; let the rest wait until it&rsquo;s needed.
            </p>
          </div>
          <Checklist
            className="min-w-[16rem]"
            items={[
              { label: "All eight volumes on the right shelves", done: shelvedCorrectly },
              { label: `Run both requests (${goodRuns.length}/2)`, done: goodRuns.length === 2 },
            ]}
          />
        </div>

        <div className="mt-6 rounded-[14px] border border-dashed border-line p-4">
          <p className="eyebrow mb-3">Book cart · {cart.length} to shelve</p>
          <div className="flex min-h-36 flex-wrap items-end gap-2">
            {cart.length ? cart.map((v) => spine(v.id)) : <p className="self-center text-sm text-ivory-mute">Cart empty.</p>}
          </div>
        </div>
        <div aria-live="polite" className="sr-only">{selectedVol ? `${selectedVol.title} selected. Choose a shelf.` : ""}</div>

        <div className="mt-6 grid gap-4 rounded-[14px] border border-line bg-ink-950 p-3 md:grid-cols-2">
          {SHELF_ORDER.map((s) => {
            const here = VOLUMES.filter((v) => placement[v.id] === s);
            return (
              <div key={s} className="flex flex-col rounded-[10px] border hairline bg-ink-900 p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="font-display text-lg text-ivory">
                    {SHELVES[s].name} <span className="font-mono text-xs text-ivory-mute">{SHELVES[s].path}</span>
                  </p>
                  <span className="text-xs text-ivory-mute">{SHELVES[s].hint}</span>
                </div>
                <div className="mt-3 flex min-h-36 flex-wrap items-end gap-2 px-2">
                  {here.length ? here.map((v) => spine(v.id)) : <span className="self-center text-xs text-ivory-mute">Empty shelf</span>}
                </div>
                <div className="h-3 rounded-[3px] border-t border-accent/40 bg-gradient-to-b from-ink-700 to-ink-850" aria-hidden />
                <Button size="sm" variant={selected ? "secondary" : "quiet"} className="mt-3 self-start" disabled={!selected} onClick={() => shelve(s)}>
                  {selectedVol ? `Shelve ${selectedVol.title} on ${SHELVES[s].name}` : `Shelve on ${SHELVES[s].name}`}
                </Button>
              </div>
            );
          })}
        </div>

        <Meter
          className="mt-8"
          label="SKILL.md length"
          value={lines}
          max={1000}
          valueText={`${lines} lines`}
          tone={lines > LINE_GUIDANCE ? "bad" : "accent"}
          thresholds={[{ at: LINE_GUIDANCE, label: `${LINE_GUIDANCE}-line guidance` }]}
        />
        {lines > LINE_GUIDANCE && (
          <p className="mt-2 text-sm text-bad">Over the guideline — this would load in full every single time the skill is used.</p>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button variant="primary" disabled={!verdict.allPlaced} onClick={() => setChecked(true)}>
            Check the shelving
          </Button>
          {!verdict.allPlaced && <span className="text-sm text-ivory-mute">{verdict.results.filter((r) => r.placed).length} of 8 shelved</span>}
        </div>
        {checked && (
          <Feedback className="mt-4" tone={verdict.allCorrect ? "ok" : "bad"} title={verdict.allCorrect ? "A well-kept library." : `${verdict.results.filter((r) => r.correct).length} of 8 on the right shelf.`}>
            {verdict.allCorrect
              ? "Essentials in SKILL.md, detail in references, code in scripts, templates in assets. Now see what actually loads."
              : "Volumes marked ✗ need moving. Ask: is this needed every time, only sometimes, run as code, or used in the output?"}
          </Feedback>
        )}
      </section>

      <section aria-labelledby="ks-part2" className="border-t hairline pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="ks-part2" className="font-display text-2xl text-ivory">Part 2 · Two requests arrive</h3>
          <SimLabel kind="illustrative" compact />
        </div>
        <p className="mt-1 max-w-2xl text-ivory-dim">Run each and watch which shelves light up. Only what the task needs enters Atlas&rsquo;s context.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {(Object.keys(REQUESTS) as RequestId[]).map((r) => (
            <Button key={r} variant={lastRun === r ? "primary" : "secondary"} icon="play" disabled={!verdict.allPlaced} onClick={() => run(r)}>
              Run: &ldquo;{REQUESTS[r].text}&rdquo;
            </Button>
          ))}
        </div>
        {load && lastRun && (
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]" aria-live="polite">
            <ul className="space-y-1.5 font-mono text-sm">
              {load.lines.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 rounded-[8px] border hairline bg-ink-950 px-3 py-2">
                  <span className="text-ivory">{l.title}</span>
                  <span className="shrink-0 text-xs text-ivory-mute">
                    {HOW[l.how]} · {l.tokens.toLocaleString("en-GB")} tokens
                  </span>
                </li>
              ))}
            </ul>
            <div className="space-y-3">
              <Meter label="Context used" value={load.total} max={load.everything} valueText={`${load.total.toLocaleString("en-GB")} tokens`} tone={verdict.allCorrect ? "ok" : "warn"} />
              <p className="text-xs text-ivory-mute">If everything loaded: {load.everything.toLocaleString("en-GB")} tokens.</p>
            </div>
          </div>
        )}
        {load && lastRun && (
          <Feedback className="mt-4" tone={verdict.allCorrect ? "ok" : "warn"} title={verdict.allCorrect ? "Progressive disclosure" : "It worked — expensively"}>
            {verdict.allCorrect
              ? lastRun === "report"
                ? "The scripts ran and only their output entered context. The 40-page glossary stayed on its shelf."
                : "This time the glossary was read — and the scripts and template were never touched."
              : "Misshelved volumes load when they shouldn't, or scripts get read as text instead of run. Fix the shelving, then run again."}
          </Feedback>
        )}
      </section>
    </div>
  );
}
