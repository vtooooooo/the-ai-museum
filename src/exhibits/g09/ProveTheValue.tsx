"use client";

import { useState } from "react";
import { Button, Checklist, Feedback, Icon, Meter, SimLabel, Slider, StatusPill } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  ASSUMED,
  CATEGORIES,
  CONSTANTS,
  evidenceStrength,
  inputsFor,
  isRoiComplete,
  MEASURED,
  score,
  type Category,
  type Inputs,
} from "@/sim/g09/roi";
import type { ExhibitProps } from "../types";

const ORDER: Category[] = ["productivity", "quality", "adoption", "sentiment"];
const gbp = (n: number) => `£${n.toLocaleString("en-GB")}`;

function figure(c: Category, i: Inputs): string {
  switch (c) {
    case "productivity":
      return `${i.hoursBefore} h → ${i.hoursAfter} h per module`;
    case "quality":
      return `${i.defectsBefore} → ${i.defectsAfter} escaped defects / month`;
    case "adoption":
      return `${i.activeUsers} of ${CONSTANTS.seats} seats active weekly`;
    case "sentiment":
      return `${i.sentimentBefore.toFixed(1)} → ${i.sentimentAfter.toFixed(1)} / 5`;
  }
}

export default function ProveTheValue({ onComplete }: ExhibitProps) {
  const [measured, setMeasured] = useState<Category[]>([]);
  const [assumed, setAssumed] = useState<Inputs>(ASSUMED);
  const [formulaViewed, setFormulaViewed] = useState(false);
  const [formulaOpen, setFormulaOpen] = useState(false);

  const inputs = inputsFor(measured, assumed);
  const s = score(inputs);
  const allAssumed = score(assumed);
  const kickoff = score(ASSUMED);
  const allMeasured = score(MEASURED);
  const strength = evidenceStrength(measured);
  useCompletion(isRoiComplete(measured, formulaViewed), onComplete);

  const c = CONSTANTS;

  return (
    <div>
      <Checklist
        items={[
          { label: `Every category measured (${measured.length}/4)`, done: measured.length === 4 },
          { label: "Formulas viewed", done: formulaViewed },
        ]}
      />
      <p className="mt-10 max-w-2xl text-lg text-ivory-dim">
        Day 30, and Sarah&rsquo;s board wants a number. The kickoff spreadsheet says <strong className="text-ivory">{kickoff.roiPercent}% ROI</strong>, but every figure in it was a guess.
      </p>

      <div className="mt-10 grid gap-12 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <ul className="divide-y divide-line/60 border-y hairline">
          {ORDER.map((cat) => {
            const isM = measured.includes(cat);
            return (
              <li key={cat} className="py-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-lg text-ivory">{CATEGORIES[cat].name}</p>
                    <p className="text-xs text-ivory-mute">{CATEGORIES[cat].measure}</p>
                  </div>
                  <StatusPill tone={isM ? "ok" : "warn"}>{isM ? "Measured" : "Assumed"}</StatusPill>
                </div>
                <p className="mt-2 font-mono text-sm text-ivory">{figure(cat, inputs)}</p>
                {!isM && cat === "productivity" && (
                  <Slider className="mt-3" label="Assumed hours after (per module)" value={assumed.hoursAfter} min={1} max={10} step={0.5} onChange={(v) => setAssumed((a) => ({ ...a, hoursAfter: v }))} format={(v) => `${v} h`} />
                )}
                {!isM && cat === "quality" && (
                  <Slider className="mt-3" label="Assumed defects after" value={assumed.defectsAfter} min={0} max={14} onChange={(v) => setAssumed((a) => ({ ...a, defectsAfter: v }))} format={(v) => `${v} / month`} />
                )}
                {!isM && (
                  <Button className="mt-3" size="sm" variant="secondary" icon="check" onClick={() => setMeasured((m) => [...m, cat])}>
                    Measure {CATEGORIES[cat].name.toLowerCase()} in the pilot
                  </Button>
                )}
                {isM && (
                  <p className="mt-1 text-xs text-ivory-mute">
                    Assumption was {figure(cat, assumed)}.
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        <aside className="space-y-5 self-start rounded-[6px] bg-ivory/[0.045] p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] sm:p-8" aria-label="ROI scorecard">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow">Scorecard · monthly</p>
            <SimLabel kind="fictional" compact />
          </div>
          <dl className="space-y-1.5 text-sm">
            {[
              ["Productivity value", gbp(s.productivityValue)],
              ["Quality value", gbp(s.qualityValue)],
              ["Cost", `− ${gbp(s.monthlyCost)}`],
              ["Adoption", `${s.adoptionRate}%`],
              ["Sentiment change", `${s.sentimentChange > 0 ? "+" : ""}${s.sentimentChange}`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className="text-ivory-dim">{k}</dt>
                <dd className="font-mono text-ivory">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="border-t hairline pt-3">
            <p className="text-sm text-ivory-dim">ROI</p>
            <p className="font-display text-5xl text-accent" aria-live="polite">{s.roiPercent}%</p>
          </div>
          <Meter label="Evidence strength" value={strength} max={100} valueText={`${strength}% measured`} tone={strength === 100 ? "ok" : strength >= 50 ? "accent" : "warn"} />
          <dl className="grid grid-cols-2 gap-4 border-t hairline pt-4 text-xs">
            <div>
              <dt className="text-ivory-mute">All assumed</dt>
              <dd className="font-mono text-base text-warn">{allAssumed.roiPercent}%</dd>
            </div>
            <div>
              <dt className="text-ivory-mute">All measured</dt>
              <dd className={cn("font-mono text-base", measured.length === 4 ? "text-ok" : "text-ivory-mute")}>{measured.length === 4 ? `${allMeasured.roiPercent}%` : "?"}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <div className="mt-12 border-t hairline">
        <button
          type="button"
          aria-expanded={formulaOpen}
          aria-controls="ptv-formulas"
          onClick={() => {
            setFormulaOpen((o) => !o);
            setFormulaViewed(true);
          }}
          className="flex min-h-11 w-full items-center justify-between gap-4 py-3 text-left text-ivory-dim hover:text-ivory"
        >
          <span>Show the formulas, with today&rsquo;s numbers</span>
          <Icon name="chevron-down" className={cn("shrink-0 transition-transform", formulaOpen && "rotate-180")} />
        </button>
        <div id="ptv-formulas" hidden={!formulaOpen} className="pb-4 pt-1">
          <ol className="space-y-2 font-mono text-sm text-ivory-dim">
            <li>adoption rate = {inputs.activeUsers} active ÷ {c.seats} seats = <span className="text-ivory">{s.adoptionRate}%</span></li>
            <li>
              hours saved = ({inputs.hoursBefore} − {inputs.hoursAfter}) × {c.modulesPerMonth} modules × {s.adoptionRate}% = <span className="text-ivory">{s.hoursSaved} h</span>
            </li>
            <li>productivity value = {s.hoursSaved} h × {gbp(c.hourlyCost)} = <span className="text-ivory">{gbp(s.productivityValue)}</span></li>
            <li>
              quality value = ({inputs.defectsBefore} − {inputs.defectsAfter}) × {gbp(c.costPerDefect)} = <span className="text-ivory">{gbp(s.qualityValue)}</span>
            </li>
            <li>monthly cost = {c.seats} seats × {gbp(c.seatCostPerMonth)} + {gbp(c.enablementPerMonth)} enablement &amp; support = <span className="text-ivory">{gbp(s.monthlyCost)}</span></li>
            <li>
              ROI = ({gbp(s.monthlyValue)} − {gbp(s.monthlyCost)}) ÷ {gbp(s.monthlyCost)} = <span className="text-accent">{s.roiPercent}%</span>
            </li>
          </ol>
          <p className="mt-3 text-xs text-ivory-mute">Sentiment is reported alongside, not converted to money.</p>
        </div>
      </div>

      {measured.length === 4 ? (
        <Feedback className="mt-8" tone="ok" title={`From ${allAssumed.roiPercent}% assumed to ${allMeasured.roiPercent}% measured`}>
          Smaller — and defensible. Every number on the board slide now traces to a baseline and a pilot measurement, and anyone can re-run the formula.
        </Feedback>
      ) : measured.length > 0 ? (
        <Feedback className="mt-8" tone="warn" title="Part evidence, part hope">
          The ROI still rests on {4 - measured.length} assumed {4 - measured.length === 1 ? "category" : "categories"}. Drag an assumption slider: the number moves, the evidence doesn&rsquo;t.
        </Feedback>
      ) : null}
    </div>
  );
}
