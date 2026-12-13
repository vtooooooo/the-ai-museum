"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { Toggle } from "@/components/ui/Toggle";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  capabilityOnline,
  CORRECT_ORDER,
  FOUNDATIONS,
  isJourneyComplete,
  leadsCorrect,
  LOOPS,
  move,
  moveTo,
  orderCorrectCount,
  STAGES,
  START_ORDER,
  type Foundation,
  type Lead,
  type LoopId,
  type StageId,
} from "@/sim/g02/journey";
import type { ExhibitProps } from "../types";

const FOUNDATION_IDS = Object.keys(FOUNDATIONS) as Foundation[];

function LoopDiagram({ active, step }: { active: LoopId | null; step: number }) {
  // Two concentric loops: outer (Delegation ↔ Diligence) around inner (Description ↔ Discernment).
  const dot = (loop: LoopId, r: number) => {
    if (active !== loop) return null;
    const angle = -Math.PI / 2 + (step / 3) * Math.PI * 2;
    return <circle cx={160 + r * Math.cos(angle)} cy={130 + r * Math.sin(angle)} r={8} className="fill-accent transition-all duration-500" />;
  };
  return (
    <svg viewBox="0 0 320 260" role="img" aria-label="Two loops: the outer loop of Delegation and Diligence surrounds the inner loop of Description and Discernment" className="mx-auto w-full max-w-sm">
      <circle cx={160} cy={130} r={110} fill="none" strokeWidth={active === "outer" ? 3 : 1.5} strokeDasharray="6 6" className={active === "outer" ? "stroke-accent" : "stroke-line"} />
      <circle cx={160} cy={130} r={58} fill="none" strokeWidth={active === "inner" ? 3 : 1.5} className={active === "inner" ? "stroke-accent" : "stroke-line"} />
      <text x={160} y={14} textAnchor="middle" className="fill-ivory-dim text-[11px]">Delegation</text>
      <text x={160} y={256} textAnchor="middle" className="fill-ivory-dim text-[11px]">Diligence</text>
      <text x={160} y={66} textAnchor="middle" className="fill-ivory text-[11px]">Description</text>
      <text x={160} y={202} textAnchor="middle" className="fill-ivory text-[11px]">Discernment</text>
      <text x={160} y={134} textAnchor="middle" className="fill-ivory-mute font-mono text-[10px]">BUILD</text>
      {dot("outer", 110)}
      {dot("inner", 58)}
    </svg>
  );
}

export default function BuildersJourney({ onComplete }: ExhibitProps) {
  const [order, setOrder] = useState<StageId[]>(START_ORDER);
  const [leads, setLeads] = useState<Partial<Record<StageId, Lead>>>({});
  const [checked, setChecked] = useState(false);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [loop, setLoop] = useState<LoopId | null>(null);
  const [step, setStep] = useState(0);
  const [loopsSeen, setLoopsSeen] = useState<LoopId[]>([]);
  const [active, setActive] = useState<Record<Foundation, boolean>>({ algorithms: true, data: true, compute: true });
  const [tested, setTested] = useState<Foundation[]>([]);

  const correct = orderCorrectCount(order);
  const orderOk = checked && correct === CORRECT_ORDER.length;
  const leadsOk = checked && leadsCorrect(leads);
  const allLeadsSet = CORRECT_ORDER.every((s) => leads[s]);
  const done = isJourneyComplete({ orderOk, leadsOk, loopsSeen, foundationsTested: tested });
  useCompletion(done, onComplete);

  function reorder(next: StageId[]) {
    setOrder(next);
    setChecked(false);
  }

  function runLoop(id: LoopId) {
    if (loop !== id) {
      setLoop(id);
      setStep(0);
      return;
    }
    const next = step + 1;
    if (next >= LOOPS[id].steps.length) {
      setStep(LOOPS[id].steps.length - 1);
    } else {
      setStep(next);
    }
    if (next >= LOOPS[id].steps.length - 1 && !loopsSeen.includes(id)) setLoopsSeen((s) => [...s, id]);
  }

  function toggleFoundation(f: Foundation, on: boolean) {
    setActive((a) => ({ ...a, [f]: on }));
    if (!on && !tested.includes(f)) setTested((t) => [...t, f]);
  }

  const online = capabilityOnline(active);
  const off = FOUNDATION_IDS.filter((f) => !active[f]);

  return (
    <div className="space-y-10">
      {/* 1 · Stages */}
      <section aria-labelledby="bj-stages" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div>
          <h3 id="bj-stages" className="font-display text-2xl text-ivory">1 · Put the journey in order, then mark who leads</h3>
          <p className="mt-1 text-sm text-ivory-mute">Use the arrows (or drag) to reorder. For each stage choose whether a person or Atlas leads.</p>
          <ol className="mt-4 space-y-2">
            {order.map((s, i) => {
              const ok = checked && CORRECT_ORDER[i] === s;
              const leadOk = checked && leads[s] === STAGES[s].lead;
              return (
                <li
                  key={s}
                  draggable
                  onDragStart={() => setDragFrom(i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragFrom !== null) reorder(moveTo(order, dragFrom, i));
                    setDragFrom(null);
                  }}
                  aria-label={`Stage ${i + 1}: ${STAGES[s].name}`}
                  className={cn(
                    "flex flex-wrap items-center gap-3 rounded-[10px] border bg-ink-850 px-3 py-2.5",
                    checked ? (ok ? "border-ok/50" : "border-bad/50") : "border-line",
                  )}
                >
                  <span className="w-6 text-center font-mono text-sm text-accent">{i + 1}</span>
                  <span className="min-w-36 flex-1">
                    <span className="block font-medium text-ivory">{STAGES[s].name}</span>
                    <span className="block text-xs text-ivory-mute">{STAGES[s].purpose}</span>
                  </span>
                  <span className="flex gap-1" role="group" aria-label={`Who leads ${STAGES[s].name}?`}>
                    {(["human", "ai"] as Lead[]).map((l) => (
                      <button
                        key={l}
                        type="button"
                        aria-pressed={leads[s] === l}
                        aria-label={`${STAGES[s].name}: ${l === "human" ? "Person leads" : "Atlas leads"}`}
                        onClick={() => {
                          setLeads((x) => ({ ...x, [s]: l }));
                          setChecked(false);
                        }}
                        className={cn(
                          "min-h-9 rounded-full border px-3 text-xs transition-colors",
                          leads[s] === l ? "border-accent bg-accent-soft text-ivory" : "border-line text-ivory-mute hover:text-ivory",
                        )}
                      >
                        {l === "human" ? "Person" : "Atlas"}
                      </button>
                    ))}
                  </span>
                  {checked && leads[s] && <StatusPill tone={leadOk ? "ok" : "bad"}>{leadOk ? "Lead right" : "Lead wrong"}</StatusPill>}
                  <span className="flex gap-1">
                    <Button size="sm" variant="quiet" icon="chevron-down" className="[&_svg]:rotate-180" aria-label={`Move ${STAGES[s].name} up`} disabled={i === 0} onClick={() => reorder(move(order, i, -1))} />
                    <Button size="sm" variant="quiet" icon="chevron-down" aria-label={`Move ${STAGES[s].name} down`} disabled={i === order.length - 1} onClick={() => reorder(move(order, i, 1))} />
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button variant="primary" disabled={!allLeadsSet} onClick={() => setChecked(true)}>
              Check the journey
            </Button>
            {!allLeadsSet && <span className="text-sm text-ivory-mute">Choose a lead for every stage first.</span>}
          </div>
          {checked && (
            <Feedback className="mt-4" tone={orderOk && leadsOk ? "ok" : "bad"} title={orderOk && leadsOk ? "The journey holds together." : `${correct} of 6 stages in place${leadsCorrect(leads) ? "" : " · some leads are wrong"}.`}>
              {orderOk && leadsOk
                ? "Atlas leads only Implementation. Every stage that decides what to build, why, and whether it's good enough is led by a person."
                : "Start from the user, end with shipping. Ask of each stage: is this deciding something, or doing something already decided?"}
            </Feedback>
          )}
        </div>
        <aside>
          <Checklist
            items={[
              { label: "Order the six stages", done: orderOk },
              { label: "Mark who leads each stage", done: leadsOk },
              { label: "Run both loops", done: loopsSeen.length === 2 },
              { label: "Switch off each foundation", done: tested.length === 3 },
            ]}
          />
        </aside>
      </section>

      {/* 2 · Loops */}
      <section aria-labelledby="bj-loops" className="grid items-center gap-6 border-t hairline pt-8 md:grid-cols-2">
        <div>
          <h3 id="bj-loops" className="font-display text-2xl text-ivory">2 · Two loops keep the work honest</h3>
          <p className="mt-1 text-sm text-ivory-mute">Step through each loop to see how it turns.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(["inner", "outer"] as LoopId[]).map((id) => (
              <Button key={id} variant={loop === id ? "primary" : "secondary"} icon="step" onClick={() => runLoop(id)}>
                {loop === id ? `Next step · ${LOOPS[id].name.toLowerCase()}` : `Run the ${LOOPS[id].name.toLowerCase()}`}
              </Button>
            ))}
          </div>
          {loop && (
            <div className="mt-4 rounded-[12px] border hairline bg-ink-950 p-4" aria-live="polite">
              <p className="eyebrow">
                {LOOPS[loop].name} · {LOOPS[loop].parts.join(" ↔ ")} · step {step + 1} of {LOOPS[loop].steps.length}
              </p>
              <p className="mt-2 text-ivory">{LOOPS[loop].steps[step]}</p>
              {loopsSeen.includes(loop) && <p className="mt-2 text-xs text-ok">Loop complete.</p>}
            </div>
          )}
        </div>
        <LoopDiagram active={loop} step={step} />
      </section>

      {/* 3 · Foundations */}
      <section aria-labelledby="bj-found" className="border-t hairline pt-8">
        <h3 id="bj-found" className="font-display text-2xl text-ivory">3 · What Atlas stands on</h3>
        <p className="mt-1 text-sm text-ivory-mute">Switch off each foundation in turn and watch what fails.</p>
        <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-2">
            {FOUNDATION_IDS.map((f) => (
              <Toggle key={f} label={FOUNDATIONS[f].name} description={FOUNDATIONS[f].role} checked={active[f]} onChange={(v) => toggleFoundation(f, v)} />
            ))}
          </div>
          <div className={cn("flex flex-col justify-center rounded-[14px] border p-5 transition-colors", online ? "border-accent/50 bg-accent-soft" : "border-bad/40 bg-ink-950")}>
            <p className="eyebrow">Capability</p>
            <p className={cn("mt-1 font-display text-3xl", online ? "text-ivory" : "text-bad")}>{online ? "Atlas online" : "Atlas offline"}</p>
            <div className="mt-3 space-y-1.5 text-sm text-ivory-dim" aria-live="polite">
              {online ? <p>Algorithms, data and compute together make the model possible.</p> : off.map((f) => <p key={f}>{FOUNDATIONS[f].without}</p>)}
            </div>
          </div>
        </div>
      </section>

      {done && (
        <Feedback tone="ok" title="The journey, the loops and the foundations — all in view.">
          AI accelerates the doing. People own the deciding — and the loops make sure what gets built is what was meant.
        </Feedback>
      )}
    </div>
  );
}
