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
    <div className="space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="max-w-2xl text-ivory-dim">
          Day 30. Sarah&rsquo;s board wants a number. The spreadsheet from the kickoff already says <strong className="text-ivory">{kickoff.roiPercent}% ROI</strong> — but every figure in it was a guess.
          Replace assumptions with pilot measurements, one category at a time.
        </p>
        <Checklist
          className="min-w-[16rem]"
          items={[
            { label: `Every category measured (${measured.length}/4)`, done: measured.length === 4 },
            { label: "Formulas viewed", done: formulaViewed },
          ]}
        />
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <ul className="space-y-3">
          {ORDER.map((cat) => {
            const isM = measured.includes(cat);
            return (
              <li key={cat} className={cn("rounded-[14px] border p-4", isM ? "border-ok/40 bg-ok/5" : "border-warn/40 bg-ink-950")}>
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

        <aside className="space-y-4 rounded-[14px] border border-accent/40 bg-ink-950 p-5" aria-label="ROI scorecard">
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
          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            <div className="rounded-[8px] border border-warn/40 p-2">
              <p className="text-ivory-mute">All assumed</p>
              <p className="font-mono text-base text-ivory">{allAssumed.roiPercent}%</p>
            </div>
            <div className={cn("rounded-[8px] border p-2", measured.length === 4 ? "border-ok/50" : "border-line border-dashed")}>
              <p className="text-ivory-mute">All measured</p>
              <p className="font-mono text-base text-ivory">{measured.length === 4 ? `${allMeasured.roiPercent}%` : "?"}</p>
            </div>
          </div>
        </aside>
      </div>

      <div className="rounded-[10px] border hairline">
        <button
          type="button"
          aria-expanded={formulaOpen}
          aria-controls="ptv-formulas"
          onClick={() => {
            setFormulaOpen((o) => !o);
            setFormulaViewed(true);
          }}
          className="flex min-h-11 w-full items-center justify-between gap-4 px-4 py-3 text-left text-ivory"
        >
          <span>Show the formulas, with today&rsquo;s numbers</span>
          <Icon name="chevron-down" className={cn("shrink-0 transition-transform", formulaOpen && "rotate-180")} />
        </button>
        <div id="ptv-formulas" hidden={!formulaOpen} className="border-t hairline px-4 py-4">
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
        <Feedback tone="ok" title={`From ${allAssumed.roiPercent}% assumed to ${allMeasured.roiPercent}% measured`}>
          Smaller — and defensible. Every number on the board slide now traces to a baseline and a pilot measurement, and anyone can re-run the formula.
        </Feedback>
      ) : measured.length > 0 ? (
        <Feedback tone="warn" title="Part evidence, part hope">
          The ROI still rests on {4 - measured.length} assumed {4 - measured.length === 1 ? "category" : "categories"}. Drag an assumption slider: the number moves, the evidence doesn&rsquo;t.
        </Feedback>
      ) : null}
    </div>
  );
}
