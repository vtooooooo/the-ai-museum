"use client";

import { useState } from "react";
import { Button, Checklist, ChoiceChips, Feedback, Icon, SimLabel } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  CRITERIA,
  isOpportunityComplete,
  isQualified,
  judgeGains,
  USE_CASE_BY_ID,
  USE_CASES,
  weakCriteria,
  type Criterion,
  type Gain,
} from "@/sim/g09/opportunity";
import type { ExhibitProps } from "../types";

const CRIT_ORDER: Criterion[] = ["volume", "complexity", "measurability", "readiness"];

export default function FindTheOpportunity({ onComplete }: ExhibitProps) {
  const [investigated, setInvestigated] = useState<string[]>([]);
  const [gains, setGains] = useState<Record<string, Gain | undefined>>({});
  const [checked, setChecked] = useState(false);
  const [candidate, setCandidate] = useState<string | null>(null);
  const [pilot, setPilot] = useState<string | null>(null);

  const g = judgeGains(gains);
  const gainsCorrect = checked && g.allCorrect;
  useCompletion(isOpportunityComplete(gainsCorrect, pilot), onComplete);

  const proposed = pilot ? USE_CASE_BY_ID[pilot] : undefined;
  const qualified = pilot ? isQualified(pilot) : false;

  return (
    <div className="space-y-12">
      <section aria-labelledby="fo-part1">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 id="fo-part1" className="font-display text-2xl text-ivory">Part 1 · Six ideas on the pinboard</h3>
            <p className="mt-1 max-w-2xl text-ivory-dim">
              Every department has a favourite. Investigate each, then decide: would it change how work is done, or just make it slightly faster?
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <SimLabel kind="fictional" compact />
            <Checklist
              className="min-w-[16rem]"
              items={[
                { label: `Investigate all six (${investigated.length}/6)`, done: investigated.length === 6 },
                { label: "Classify marginal vs structural", done: gainsCorrect },
                { label: "Propose a qualified pilot", done: qualified && gainsCorrect },
              ]}
            />
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {USE_CASES.map((u, i) => {
            const open = investigated.includes(u.id);
            const r = g.results.find((x) => x.id === u.id);
            return (
              <article
                key={u.id}
                className={cn(
                  "relative flex flex-col rounded-[6px] border bg-ink-850 p-4 pt-6",
                  i % 2 ? "md:rotate-[0.4deg]" : "md:-rotate-[0.4deg]",
                  checked && r?.correct ? "border-ok/50" : checked && r?.answered ? "border-bad/50" : "border-line",
                )}
              >
                <span aria-hidden className="absolute left-1/2 top-2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-accent shadow" />
                <h4 className="font-display text-lg leading-snug text-ivory">{u.title}</h4>
                <p className="mt-1 text-sm text-ivory-mute">{u.pitch}</p>
                {open ? (
                  <dl className="mt-3 space-y-1.5 text-sm">
                    {CRIT_ORDER.map((c) => (
                      <div key={c} className="flex gap-2">
                        <Icon name={u.facts[c].strong ? "check" : "alert"} className={cn("mt-0.5 shrink-0", u.facts[c].strong ? "text-ok" : "text-warn")} />
                        <div>
                          <dt className="inline text-ivory">{CRITERIA[c]}: </dt>
                          <dd className="inline text-ivory-dim">{u.facts[c].text}</dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <Button className="mt-3 self-start" size="sm" variant="secondary" icon="eye" aria-label={`Investigate: ${u.title}`} onClick={() => setInvestigated((x) => [...x, u.id])}>
                    Investigate
                  </Button>
                )}
                {open && (
                  <ChoiceChips<Gain>
                    className="mt-4"
                    legend={`Gain type: ${u.title}`}
                    hideLegend
                    value={gains[u.id] ?? null}
                    onChange={(v) => {
                      setGains((a) => ({ ...a, [u.id]: v }));
                      setChecked(false);
                    }}
                    options={[
                      { value: "marginal", label: "Marginal" },
                      { value: "structural", label: "Structural" },
                    ]}
                  />
                )}
                {checked && r?.correct && u.pattern && <p className="mt-2 text-xs text-ok">Pattern: {u.pattern}</p>}
              </article>
            );
          })}
        </div>
        <Button className="mt-5" variant="primary" disabled={!g.allAnswered} onClick={() => setChecked(true)}>
          Check classification
        </Button>
        {checked && (
          <Feedback className="mt-4" tone={g.allCorrect ? "ok" : "bad"} title={g.allCorrect ? "Four structural, two marginal." : `${g.correctCount} of 6 classified correctly.`}>
            {g.allCorrect
              ? "Autocomplete and an everything-chatbot save seconds that can't be measured. Modernisation, test coverage, documentation and new features change what a team can deliver. But structural isn't enough on its own."
              : "Marginal gains shave time off existing tasks. Structural gains change what work gets done — usually in an established pattern like modernisation, testing, documentation or new features."}
          </Feedback>
        )}
      </section>

      <section aria-labelledby="fo-part2" className="border-t hairline pt-8">
        <h3 id="fo-part2" className="font-display text-2xl text-ivory">Part 2 · Choose the pilot</h3>
        <p className="mt-1 max-w-2xl text-ivory-dim">A pilot must be structural and strong on volume, complexity, measurability and developer readiness.</p>
        <ChoiceChips<string>
          className="mt-5"
          legend="Pilot candidate"
          layout="grid"
          value={candidate}
          onChange={setCandidate}
          options={USE_CASES.map((u) => ({ value: u.id, label: u.title, disabled: !gainsCorrect }))}
        />
        {!gainsCorrect && <p className="mt-2 text-sm text-ivory-mute">Classify all six correctly first.</p>}
        <Button className="mt-4" variant="primary" icon="flag" disabled={!candidate || !gainsCorrect} onClick={() => setPilot(candidate)}>
          Propose as the pilot
        </Button>
        {proposed && pilot && (
          <Feedback className="mt-4" tone={qualified ? "ok" : "bad"} title={qualified ? "Qualified." : "Sarah's steering group says no."}>
            {qualified
              ? `${proposed.title}: high volume, real complexity, metrics already tracked, and a team that owns the work and wants help. A pilot that can prove something.`
              : proposed.gain === "marginal"
                ? "Even a perfect rollout would produce gains too small to measure."
                : `Structural, but weak on ${weakCriteria(pilot).map((c) => CRITERIA[c].toLowerCase()).join(" and ")}. Without that, the pilot can't show a result in 30 days.`}
          </Feedback>
        )}
      </section>
    </div>
  );
}
