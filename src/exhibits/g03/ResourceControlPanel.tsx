"use client";

import { useState } from "react";
import { Checklist } from "@/components/ui/Checklist";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback } from "@/components/ui/Feedback";
import { Meter } from "@/components/ui/Meter";
import { SimLabel } from "@/components/ui/SimLabel";
import { Slider } from "@/components/ui/Slider";
import { Toggle } from "@/components/ui/Toggle";
import { useCompletion } from "@/lib/useCompletion";
import { ENGINE_ORDER, ENGINES, type Engine } from "@/sim/g03/engines";
import {
  CACHED_PREFIX,
  DAILY_BUDGET,
  DEV_TOOLS,
  PURPOSES,
  simulatePanel,
  START_PANEL,
  TARGET_TICKETS,
  toolsMatched,
  type DevTool,
  type PanelState,
} from "@/sim/g03/resources";
import type { ExhibitProps } from "../types";
import { Blueprint } from "./Blueprint";

const fmt = (n: number) => n.toLocaleString("en-GB");

export default function ResourceControlPanel({ onComplete }: ExhibitProps) {
  const [s, setS] = useState<PanelState>(START_PANEL);
  const [answers, setAnswers] = useState<Record<string, DevTool | undefined>>({});
  const [missionMet, setMissionMet] = useState(false);

  const sim = simulatePanel(s);
  const matched = toolsMatched(answers);
  // The mission counts once it has been met; the panel can still be explored afterwards.
  const metNow = sim.passed;
  if (metNow && !missionMet) setMissionMet(true);
  useCompletion(missionMet && matched, onComplete);

  function set<K extends keyof PanelState>(k: K, v: PanelState[K]) {
    setS((x) => ({ ...x, [k]: v }));
  }

  const tone = sim.passed ? "ok" : !sim.withinBudget ? "bad" : "warn";

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Controls */}
        <Blueprint label="Controls">
          <div className="space-y-5">
            <Slider label="Tickets per day" value={s.requests} min={10_000} max={80_000} step={5_000} onChange={(v) => set("requests", v)} format={fmt} />
            <Slider
              label="Input tokens per ticket"
              value={s.inputTokens}
              min={2000}
              max={5000}
              step={250}
              onChange={(v) => set("inputTokens", v)}
              format={fmt}
              hint={`Includes a ${fmt(CACHED_PREFIX)}-token instruction block repeated on every request.`}
            />
            <Slider label="Output tokens per ticket" value={s.outputTokens} min={100} max={1000} step={50} onChange={(v) => set("outputTokens", v)} format={fmt} hint="A category label and a one-line reason need far less than a paragraph." />
            <ChoiceChips<Engine>
              legend="Engine"
              value={s.engine}
              onChange={(v) => set("engine", v)}
              options={ENGINE_ORDER.map((e) => ({ value: e, label: ENGINES[e].name }))}
            />
            <Toggle label="Prompt caching" description="Reuse the repeated instruction block instead of processing it fresh each time." checked={s.caching} onChange={(v) => set("caching", v)} />
            <Toggle label="Daily usage limit" description={`Cap usage at the ${DAILY_BUDGET}-unit budget. Work beyond it is throttled.`} checked={s.usageLimit} onChange={(v) => set("usageLimit", v)} />
          </div>
        </Blueprint>

        {/* Readout */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-2xl text-ivory">Today&rsquo;s run</h3>
            <SimLabel kind="illustrative" compact />
          </div>
          <Meter
            label="Usage units"
            value={sim.units}
            max={Math.max(DAILY_BUDGET * 2, sim.units)}
            valueText={`${fmt(Math.round(sim.units))} / ${DAILY_BUDGET} budget`}
            tone={sim.withinBudget ? "ok" : "bad"}
            thresholds={[{ at: DAILY_BUDGET, label: "Budget" }]}
          />
          <Meter
            label="Tickets processed"
            value={sim.processed}
            max={Math.max(TARGET_TICKETS, s.requests)}
            valueText={`${fmt(sim.processed)} / ${fmt(TARGET_TICKETS)}`}
            tone={sim.allTickets ? "ok" : "warn"}
            thresholds={[{ at: TARGET_TICKETS, label: "Target" }]}
          />
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-[10px] border hairline bg-ink-950 p-3">
              <dt className="text-ivory-mute">Units per 1,000 tickets</dt>
              <dd className="font-mono text-lg text-ivory">{(sim.per * 1000).toFixed(1)}</dd>
            </div>
            <div className="rounded-[10px] border hairline bg-ink-950 p-3">
              <dt className="text-ivory-mute">Throttled</dt>
              <dd className="font-mono text-lg text-ivory">{fmt(sim.throttled)}</dd>
            </div>
          </dl>
          <Feedback
            tone={tone}
            title={
              sim.passed
                ? "All tickets processed within budget."
                : !sim.withinBudget
                  ? `Over budget by ${fmt(Math.round(sim.units - DAILY_BUDGET))} units.`
                  : sim.throttled > 0
                    ? `${fmt(sim.throttled)} tickets throttled by the limit.`
                    : `Only ${fmt(sim.processed)} of ${fmt(TARGET_TICKETS)} tickets handled.`
            }
          >
            {sim.passed
              ? "You shaped the usage instead of discovering it on the bill."
              : !sim.withinBudget
                ? "Volume × size × engine. Which of those can change without hurting the job?"
                : sim.throttled > 0
                  ? "The limit prevented a surprise — but it didn't make anything cheaper. Reduce the weight of each request."
                  : "Fewer tickets is cheaper, but it isn't the job. All 50,000 need processing."}
          </Feedback>
        </div>
      </div>

      {/* Operator's desk */}
      <section aria-labelledby="rcp-tools" className="border-t hairline pt-8">
        <div className="flex flex-wrap items-center gap-2">
          <h3 id="rcp-tools" className="font-display text-2xl text-ivory">The operator&rsquo;s desk</h3>
          <SimLabel kind="course" compact />
        </div>
        <p className="mt-1 text-sm text-ivory-mute">Which way into the platform fits each need?</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {PURPOSES.map((p) => {
            const a = answers[p.id];
            return (
              <div key={p.id} className="rounded-[12px] border hairline bg-ink-950 p-4">
                <p className="text-ivory">{p.text}</p>
                <ChoiceChips<DevTool>
                  className="mt-3"
                  legend={`Tool for: ${p.text}`}
                  hideLegend
                  value={a ?? null}
                  onChange={(v) => setAnswers((x) => ({ ...x, [p.id]: v }))}
                  options={(Object.keys(DEV_TOOLS) as DevTool[]).map((t) => ({ value: t, label: DEV_TOOLS[t] }))}
                />
                {a && <p className={a === p.answer ? "mt-2 text-xs text-ok" : "mt-2 text-xs text-bad"}>{a === p.answer ? "Right tool." : "Not the best fit — think about who is using it, and how."}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <Checklist
        items={[
          { label: "Process all 50,000 tickets within budget", done: missionMet },
          { label: "Match the four tools", done: matched },
        ]}
      />
    </div>
  );
}
