"use client";

import { useState } from "react";
import { Button, Checklist, Feedback, Icon, Toggle } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import { failuresFor, isHandoffComplete, judgePack, KIT, PACK_DOCS, type KitItem } from "@/sim/g09/handoff";
import type { ExhibitProps } from "../types";

const MONTHS = [1, 2, 3, 4, 5, 6];

export default function HandoffChallenge({ onComplete }: ExhibitProps) {
  const [packed, setPacked] = useState<string[]>([]);
  const [simulated, setSimulated] = useState<string[] | null>(null);
  const [failures, setFailures] = useState<KitItem[] | null>(null);
  const [docs, setDocs] = useState<string[]>([]);
  const [packChecked, setPackChecked] = useState(false);

  const pack = judgePack(docs);
  const packCorrect = packChecked && pack.correct;
  const kitClean = simulated !== null && failuresFor(simulated).length === 0;
  useCompletion(isHandoffComplete(simulated, packCorrect), onComplete);

  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  return (
    <div className="space-y-12">
      <section aria-labelledby="hc-part1">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 id="hc-part1" className="font-display text-2xl text-ivory">Part 1 · Pack the handoff kit</h3>
            <p className="mt-1 max-w-2xl text-ivory-dim">
              Your engagement ends Friday. Nova must succeed without you. Pack what they&rsquo;ll need — then fast-forward six months.
            </p>
          </div>
          <Checklist
            className="min-w-[16rem]"
            items={[
              { label: "Six months with no failure modes", done: kitClean },
              { label: "Delivery Plan Pack assembled", done: packCorrect },
            ]}
          />
        </div>
        <div className="mt-6 grid gap-2 md:grid-cols-2">
          {KIT.map((k) => (
            <Toggle
              key={k.id}
              label={k.label}
              checked={packed.includes(k.id)}
              onChange={() => {
                setPacked((p) => toggle(p, k.id));
              }}
            />
          ))}
        </div>
        <Button className="mt-5" variant="primary" icon="play" onClick={() => {
          setSimulated(packed);
          setFailures(failuresFor(packed));
        }}>
          Fast-forward six months
        </Button>

        {failures && simulated && (
          <div className="mt-6" aria-live="polite">
            <ol className="grid gap-3 md:grid-cols-3 xl:grid-cols-6">
              {MONTHS.map((m) => {
                const here = failures.filter((f) => f.month === m);
                return (
                  <li key={m} className={cn("rounded-[10px] border p-3", here.length ? "border-bad/50 bg-bad/5" : "border-ok/30 bg-ink-950")}>
                    <p className="eyebrow">Month {m}</p>
                    {here.length ? (
                      <ul className="mt-2 space-y-2">
                        {here.map((f) => (
                          <li key={f.id} className="text-sm">
                            <p className="flex items-center gap-1.5 text-ivory">
                              <Icon name="alert" className="shrink-0 text-bad" /> {f.failureName}
                            </p>
                            <p className="text-xs text-ivory-dim">{f.failure}</p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 flex items-center gap-1.5 text-sm text-ok">
                        <Icon name="check" /> Running smoothly
                      </p>
                    )}
                  </li>
                );
              })}
            </ol>
            <Feedback className="mt-4" tone={failures.length ? "bad" : "ok"} title={failures.length ? `${failures.length} failure mode${failures.length === 1 ? "" : "s"} appeared` : "Nova runs it without you."}>
              {failures.length
                ? "Each failure traces back to something missing from the kit — or something that kept Nova dependent. Repack and run it again."
                : "Documentation, Skills, evidence, a champion and an owner for CLAUDE.md: the capability now lives inside Nova."}
            </Feedback>
          </div>
        )}
      </section>

      <section aria-labelledby="hc-part2" className="border-t hairline pt-8">
        <h3 id="hc-part2" className="font-display text-2xl text-ivory">Part 2 · The Delivery Plan Pack</h3>
        <p className="mt-1 max-w-2xl text-ivory-dim">Sarah wants the engagement in one folder: the four parts that let the next team repeat it. Choose exactly those.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {PACK_DOCS.map((d) => {
            const on = docs.includes(d.id);
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setDocs((x) => toggle(x, d.id));
                  setPackChecked(false);
                }}
                className={cn(
                  "relative min-h-24 rounded-[4px_14px_14px_14px] border p-4 pt-5 text-left transition-colors",
                  on ? "border-accent bg-accent-soft" : "border-line bg-ink-850 hover:border-ivory-mute",
                )}
              >
                <span aria-hidden className={cn("absolute -top-2 left-0 h-2 w-16 rounded-t-[4px] border border-b-0", on ? "border-accent bg-accent-soft" : "border-line bg-ink-850")} />
                <span className="block font-display text-lg text-ivory">{d.label}</span>
                <span className="mt-1 block text-xs text-ivory-mute">{d.detail}</span>
              </button>
            );
          })}
        </div>
        <Button className="mt-5" variant="primary" disabled={docs.length === 0} onClick={() => setPackChecked(true)}>
          Assemble the pack
        </Button>
        {packChecked && (
          <Feedback className="mt-4" tone={pack.correct ? "ok" : "bad"} title={pack.correct ? "Qualification · Pilot design · ROI scorecard · Champion plan" : "Not the pack Sarah needs"}>
            {pack.correct
              ? "Why this use case, how the pilot ran, what it proved, and who keeps it going. Enough for another team to do it again."
              : pack.extra.length
                ? "Something in there isn't a plan — it's inspiration, procurement or raw data."
                : `${pack.missing.length} part${pack.missing.length === 1 ? " is" : "s are"} missing.`}
          </Feedback>
        )}
      </section>
    </div>
  );
}
