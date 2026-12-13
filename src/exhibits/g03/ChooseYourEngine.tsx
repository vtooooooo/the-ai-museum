"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { Meter } from "@/components/ui/Meter";
import { SimLabel } from "@/components/ui/SimLabel";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import { ENGINE_ORDER, ENGINES, fitOf, idealSpend, JOBS, judgeEngines, relativeSpend, type Engine } from "@/sim/g03/engines";
import type { ExhibitProps } from "../types";
import { Blueprint } from "./Blueprint";

/** A four-notch gauge: notch = engine tier; the needle shows the chosen engine. */
function Gauge({ chosen, need, revealed }: { chosen: Engine | undefined; need: Engine; revealed: boolean }) {
  const tier = chosen ? ENGINES[chosen].tier : 0;
  const angle = chosen ? -135 + ((tier - 1) / 3) * 270 : -150;
  const needAngle = -135 + ((ENGINES[need].tier - 1) / 3) * 270;
  return (
    <svg viewBox="0 0 80 80" className="hidden h-20 w-20 shrink-0 sm:block" aria-hidden="true">
      <circle cx={40} cy={40} r={32} fill="none" strokeWidth={6} className="stroke-ink-800" strokeDasharray="150 51" transform="rotate(135 40 40)" />
      {[0, 1, 2, 3].map((i) => {
        const a = ((-135 + (i / 3) * 270 - 90) * Math.PI) / 180;
        return <circle key={i} cx={40 + 32 * Math.cos(a)} cy={40 + 32 * Math.sin(a)} r={3} className={i < tier ? "fill-accent" : "fill-line"} />;
      })}
      {revealed && (
        <line x1={40} y1={40} x2={40 + 34 * Math.cos(((needAngle - 90) * Math.PI) / 180)} y2={40 + 34 * Math.sin(((needAngle - 90) * Math.PI) / 180)} strokeWidth={1} strokeDasharray="2 2" className="stroke-ivory-mute" />
      )}
      <line x1={40} y1={40} x2={40} y2={14} strokeWidth={2.5} strokeLinecap="round" className="stroke-ivory transition-transform duration-500" style={{ transform: `rotate(${angle}deg)`, transformOrigin: "40px 40px" }} />
      <circle cx={40} cy={40} r={4} className="fill-ivory" />
    </svg>
  );
}

export default function ChooseYourEngine({ onComplete }: ExhibitProps) {
  const [assign, setAssign] = useState<Record<string, Engine | undefined>>({});
  const [checked, setChecked] = useState(false);
  const judged = judgeEngines(assign);
  useCompletion(checked && judged.passed, onComplete);

  const spend = relativeSpend(assign);
  const ideal = idealSpend();

  return (
    <div>
      <Checklist
        items={[
          { label: "Assign an engine to all five jobs", done: judged.allAssigned },
          { label: "Every engine capable enough", done: checked && judged.passed },
        ]}
      />

      <section aria-label="The engines" className="mt-10">
        <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-4">
          {ENGINE_ORDER.map((e) => (
            <div key={e} className="border-t border-accent/30 pt-3">
              <dt className="font-display text-xl text-ivory">{ENGINES[e].name}</dt>
              <dd className="mt-1 text-sm text-ivory-dim">{ENGINES[e].position}</dd>
              <dd className="mt-2 font-mono text-xs text-ivory-mute">
                Speed <span className="text-ivory">{ENGINES[e].speed}</span> · Cost <span className="text-ivory">{ENGINES[e].cost}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 flex flex-wrap items-center gap-2 text-xs text-ivory-mute">
          <SimLabel kind="course" compact /> Qualitative positions only — no benchmark scores.
        </p>
      </section>

      <Blueprint label="Five jobs" className="mt-12">
        <ol className="divide-y divide-accent/15">
          {JOBS.map((j, i) => {
            const chosen = assign[j.id];
            const fit = chosen ? fitOf(chosen, j.need) : null;
            return (
              <li key={j.id} className={cn("border-l-2 py-5 pl-3 first:pt-1 last:pb-1 sm:pl-3", checked && fit === "under" ? "border-l-bad/70" : "border-l-transparent")}>
                <div className="flex flex-wrap items-center gap-4">
                  <Gauge chosen={chosen} need={j.need} revealed={checked} />
                  <div className="min-w-48 flex-1">
                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-ivory-mute">Job {i + 1} · volume {j.volume}</p>
                    <p className="mt-1 font-display text-lg text-ivory">{j.title}</p>
                    <p className="text-sm text-ivory-mute">{j.detail}</p>
                  </div>
                  <ChoiceChips<Engine>
                    legend={`Engine for: ${j.title}`}
                    hideLegend
                    value={chosen ?? null}
                    onChange={(v) => {
                      setAssign((a) => ({ ...a, [j.id]: v }));
                      setChecked(false);
                    }}
                    options={ENGINE_ORDER.map((e) => ({ value: e, label: ENGINES[e].name }))}
                  />
                </div>
                {checked && fit && (
                  <div className="mt-3 flex flex-wrap items-start gap-2 text-sm">
                    <StatusPill tone={fit === "fit" ? "ok" : fit === "over" ? "warn" : "bad"}>
                      {fit === "fit" ? "Good fit" : fit === "over" ? "Works — costs more" : "May struggle"}
                    </StatusPill>
                    <span className="text-ivory-dim">{fit === "under" ? `Too light for this job. ${j.why}` : fit === "over" ? `More engine than needed. ${j.why}` : j.why}</span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </Blueprint>

      <div className="mt-10 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-end">
        <Meter
          label={
            <span className="inline-flex items-center gap-2">
              Relative running cost <SimLabel kind="illustrative" compact />
            </span>
          }
          value={spend}
          max={Math.max(ideal * 3, spend)}
          valueText={judged.allAssigned ? `${(spend / ideal).toFixed(1)}× the best-fit line-up` : "—"}
          tone={judged.allAssigned && spend > ideal ? "warn" : "accent"}
          thresholds={[{ at: ideal, label: "Best fit" }]}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" disabled={!judged.allAssigned} onClick={() => setChecked(true)}>
            Run the jobs
          </Button>
          {!judged.allAssigned && <span className="text-sm text-ivory-mute">Choose an engine for every job.</span>}
        </div>
      </div>

      {checked && (
        <Feedback
          className="mt-6"
          tone={judged.under > 0 ? "bad" : judged.over > 0 ? "warn" : "ok"}
          title={judged.under > 0 ? `${judged.under} job${judged.under > 1 ? "s" : ""} may struggle.` : judged.over > 0 ? `Every job runs — ${judged.over} with more engine than it needs.` : "Every engine fits its job."}
        >
          {judged.under > 0
            ? "A lighter engine is cheaper and faster, but too little capability for complex work risks poor results. Move those jobs up."
            : judged.over > 0
              ? "Over-provisioning works, but you pay for capacity you don't use — and high-volume jobs multiply that cost."
              : "Speed and low cost where volume dominates; depth only where the problem demands it."}
        </Feedback>
      )}
    </div>
  );
}
