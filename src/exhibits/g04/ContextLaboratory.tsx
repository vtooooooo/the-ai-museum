"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { Meter } from "@/components/ui/Meter";
import { SimLabel } from "@/components/ui/SimLabel";
import { Toggle } from "@/components/ui/Toggle";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  EFFECT_NOTES,
  meets,
  MISSIONS,
  scoreMission,
  START_SETTINGS,
  type LabSettings,
  type MissionId,
  type Scores,
  type Thinking,
} from "@/sim/g04/context";
import type { ExhibitProps } from "../types";

const METRIC: Record<keyof Scores, string> = { quality: "Answer quality", resources: "Resources used", time: "Response time" };
const TOGGLES = ["retrieval", "caching", "compaction", "memory"] as const;
const TOGGLE_NAME: Record<(typeof TOGGLES)[number], string> = {
  retrieval: "Just-in-time retrieval",
  caching: "Prompt caching",
  compaction: "Compaction",
  memory: "Memory",
};

export default function ContextLaboratory({ onComplete }: ExhibitProps) {
  const [mission, setMission] = useState<MissionId>("manual");
  const [s, setSettings] = useState<LabSettings>(START_SETTINGS);
  const [runs, setRuns] = useState<Partial<Record<MissionId, boolean>>>({});
  const [solved, setSolved] = useState<MissionId[]>([]);

  useCompletion(solved.includes("manual") && solved.includes("faq"), onComplete);

  const m = MISSIONS[mission];
  const scores = scoreMission(m, s);
  const last = runs[mission];

  function set(next: Partial<LabSettings>) {
    setSettings((x) => ({ ...x, ...next }));
    setRuns({});
  }

  function runMission() {
    const ok = m.targets.every((t) => meets(t, scores));
    setRuns((r) => ({ ...r, [mission]: ok }));
    if (ok && !solved.includes(mission)) setSolved((x) => [...x, mission]);
  }

  return (
    <div className="space-y-8">
      <ChoiceChips<MissionId>
        legend="Mission"
        value={mission}
        onChange={(v) => {
          setMission(v);
          setRuns({});
        }}
        options={(Object.keys(MISSIONS) as MissionId[]).map((id) => ({
          value: id,
          label: (
            <span className="inline-flex items-center gap-2">
              {MISSIONS[id].name}
              {solved.includes(id) && <span className="text-ok">✓</span>}
            </span>
          ),
        }))}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <div className="rounded-[14px] border border-accent/30 bg-[radial-gradient(70%_80%_at_0%_0%,var(--accent-soft),transparent)] p-5">
            <p className="eyebrow">Mission brief</p>
            <p className="mt-2 font-display text-xl leading-snug text-ivory">{m.brief}</p>
            <ul className="mt-3 flex flex-wrap gap-2 text-xs">
              {m.targets.map((t) => (
                <li key={t.metric} className="rounded-full border border-line px-2.5 py-1 font-mono text-ivory-dim">
                  {METRIC[t.metric]} {t.op === ">=" ? "≥" : "≤"} {t.value}
                </li>
              ))}
            </ul>
          </div>
          <ChoiceChips<Thinking>
            legend="Extended thinking"
            value={s.thinking}
            onChange={(v) => set({ thinking: v })}
            options={[
              { value: "none", label: "Off" },
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
            ]}
          />
          <p className="-mt-3 text-xs text-ivory-mute">{EFFECT_NOTES.thinking}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {TOGGLES.map((k) => (
              <Toggle key={k} label={TOGGLE_NAME[k]} description={EFFECT_NOTES[k]} checked={s[k]} onChange={(v) => set({ [k]: v })} />
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-2xl text-ivory">Instruments</h3>
            <SimLabel kind="illustrative" compact />
          </div>
          {(Object.keys(METRIC) as Array<keyof Scores>).map((k) => {
            const target = m.targets.find((t) => t.metric === k);
            const ok = target ? meets(target, scores) : null;
            return (
              <Meter
                key={k}
                label={
                  <span className="inline-flex items-center gap-2">
                    {METRIC[k]}
                    {target && <span className={cn("text-xs", ok ? "text-ok" : "text-bad")}>{ok ? "on target" : "off target"}</span>}
                  </span>
                }
                value={scores[k]}
                valueText={`${scores[k]} / 100`}
                tone={ok === null ? "accent" : ok ? "ok" : "bad"}
                thresholds={target ? [{ at: target.value, label: "Target" }] : undefined}
              />
            );
          })}
          <Button variant="primary" icon="play" onClick={runMission}>
            Run the mission
          </Button>
          {last !== undefined && (
            <Feedback tone={last ? "ok" : "bad"} title={last ? `${m.name}: every target met.` : `${m.name}: targets missed.`}>
              {last
                ? mission === "manual"
                  ? "Retrieval brought in only the pages that matter; thinking spent effort where the problem was hard."
                  : "The same question, two hundred times: caching the repeated prefix beats thinking harder about an easy answer."
                : m.targets
                    .filter((t) => !meets(t, scores))
                    .map((t) => `${METRIC[t.metric]} is ${scores[t.metric]}, target ${t.op === ">=" ? "at least" : "at most"} ${t.value}.`)
                    .join(" ")}
            </Feedback>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Checklist
          className="min-w-64"
          items={[
            { label: "Solve the hard question", done: solved.includes("manual") },
            { label: "Solve the repeated question", done: solved.includes("faq") },
          ]}
        />
        {solved.length === 1 && <StatusPill tone="info">Now switch mission — do the same settings still work?</StatusPill>}
      </div>
    </div>
  );
}
