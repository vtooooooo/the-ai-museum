"use client";

import { useState } from "react";
import { Button, Checklist, ExhibitPart, Feedback, Icon, Toggle } from "@/components/ui";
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
    <div>
      <Checklist
        items={[
          { label: "Six months with no failure modes", done: kitClean },
          { label: "Delivery Plan Pack assembled", done: packCorrect },
        ]}
      />
      <ExhibitPart
        number={1}
        title="Pack the handoff kit"
        intro="Your engagement ends Friday and Nova must succeed without you. Pack what they’ll need, then fast-forward six months."
        className="mt-10"
      >
        <div className="grid gap-x-8 gap-y-1 md:grid-cols-2">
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
        <Button className="mt-8" variant="primary" icon="play" onClick={() => {
          setSimulated(packed);
          setFailures(failuresFor(packed));
        }}>
          Fast-forward six months
        </Button>

        {failures && simulated && (
          <div className="mt-10" aria-live="polite">
            <ol className="grid gap-x-6 gap-y-6 sm:grid-cols-3 xl:grid-cols-6">
              {MONTHS.map((m) => {
                const here = failures.filter((f) => f.month === m);
                return (
                  <li key={m} className={cn("border-t-2 pt-3", here.length ? "border-bad/70" : "border-ok/40")}>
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
            <Feedback className="mt-8" tone={failures.length ? "bad" : "ok"} title={failures.length ? `${failures.length} failure mode${failures.length === 1 ? "" : "s"} appeared` : "Nova runs it without you."}>
              {failures.length
                ? "Each failure traces back to something missing from the kit — or something that kept Nova dependent. Repack and run it again."
                : "Documentation, Skills, evidence, a champion and an owner for CLAUDE.md: the capability now lives inside Nova."}
            </Feedback>
          </div>
        )}
      </ExhibitPart>

      <ExhibitPart
        number={2}
        title="The Delivery Plan Pack"
        intro="Sarah wants the engagement in one folder: the four parts that let the next team repeat it. Choose exactly those."
        ready={kitClean}
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
                  "relative min-h-24 rounded-[14px] border p-4 text-left transition-colors",
                  on ? "border-accent bg-accent-soft" : "border-line/70 hover:border-ivory-mute hover:bg-ivory/[0.03]",
                )}
              >
                <span className="flex items-start justify-between gap-2 font-display text-lg text-ivory">
                  {d.label}
                  {on && <Icon name="check" className="mt-1 shrink-0 text-accent" />}
                </span>
                <span className="mt-1 block text-xs text-ivory-mute">{d.detail}</span>
              </button>
            );
          })}
        </div>
        <Button className="mt-8" variant="primary" disabled={docs.length === 0} onClick={() => setPackChecked(true)}>
          Assemble the pack
        </Button>
        {packChecked && (
          <Feedback className="mt-6" tone={pack.correct ? "ok" : "bad"} title={pack.correct ? "Qualification · Pilot design · ROI scorecard · Champion plan" : "Not the pack Sarah needs"}>
            {pack.correct
              ? "Why this use case, how the pilot ran, what it proved, and who keeps it going. Enough for another team to do it again."
              : pack.extra.length
                ? "Something in there isn't a plan — it's inspiration, procurement or raw data."
                : `${pack.missing.length} part${pack.missing.length === 1 ? " is" : "s are"} missing.`}
          </Feedback>
        )}
      </ExhibitPart>
    </div>
  );
}
