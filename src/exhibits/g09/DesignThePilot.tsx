"use client";

import { useState } from "react";
import { Button, Checklist, ChoiceChips, Feedback, Icon, SimLabel, Slider, Toggle } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  COURSE_COHORT_GUIDANCE,
  DEFAULT_CONFIG,
  healthChecks,
  isHealthy,
  PHASES,
  simulate,
  type Duration,
  type Ownership,
  type PilotConfig,
  type Scope,
  type Severity,
  type Threshold,
  type TimelineEvent,
} from "@/sim/g09/pilot";
import type { ExhibitProps } from "../types";

const SEV: Record<Severity, { cls: string; icon: "check" | "info" | "alert" | "cross"; label: string }> = {
  good: { cls: "border-ok/50 text-ivory", icon: "check", label: "On track" },
  expected: { cls: "border-info/40 text-ivory-dim", icon: "info", label: "Expected" },
  warn: { cls: "border-warn/50 text-ivory", icon: "alert", label: "Warning" },
  bad: { cls: "border-bad/60 text-ivory", icon: "cross", label: "Problem" },
};
const SEV_TEXT: Record<Severity, string> = { good: "text-ok", expected: "text-info", warn: "text-warn", bad: "text-bad" };

export default function DesignThePilot({ onComplete }: ExhibitProps) {
  const [c, setC] = useState<PilotConfig>(DEFAULT_CONFIG);
  const [simulated, setSimulated] = useState<PilotConfig | null>(null);
  const [events, setEvents] = useState<TimelineEvent[] | null>(null);

  const set = <K extends keyof PilotConfig>(k: K, v: PilotConfig[K]) => setC((x) => ({ ...x, [k]: v }));
  const stale = simulated !== null && JSON.stringify(simulated) !== JSON.stringify(c);
  const healthySim = simulated !== null && isHealthy(simulated);
  useCompletion(healthySim, onComplete);
  const checks = healthChecks(c);

  function run() {
    setSimulated(c);
    setEvents(simulate(c));
  }

  return (
    <div className="space-y-10">
      <div className="grid gap-8 lg:grid-cols-[24rem_minmax(0,1fr)]">
        <div className="space-y-5 rounded-[14px] border hairline bg-ink-950 p-5">
          <p className="eyebrow">Pilot charter · Inventory modernisation</p>
          <Slider
            label="Cohort size"
            value={c.cohort}
            min={4}
            max={30}
            onChange={(v) => set("cohort", v)}
            format={(v) => `${v} developers`}
            hint={
              <span className="flex flex-wrap items-center gap-2">
                The course recommends at least {COURSE_COHORT_GUIDANCE} developers who own the use case — guidance, not a universal law. <SimLabel kind="course" compact />
              </span>
            }
          />
          <ChoiceChips<Ownership>
            legend="Participants"
            value={c.ownership}
            onChange={(v) => set("ownership", v)}
            options={[
              { value: "owners", label: "The team that owns the system" },
              { value: "volunteers", label: "Volunteers from anywhere" },
            ]}
          />
          <ChoiceChips<Scope>
            legend="Scope"
            value={c.scope}
            onChange={(v) => set("scope", v)}
            options={[
              { value: "one", label: "One use case" },
              { value: "three", label: "Three use cases at once" },
            ]}
          />
          <ChoiceChips<Duration>
            legend="Duration"
            value={c.duration}
            onChange={(v) => set("duration", v)}
            options={[
              { value: "14", label: "14 days" },
              { value: "30", label: "30 days" },
              { value: "open", label: "Open-ended" },
            ]}
          />
          <ChoiceChips<Threshold>
            legend="Success threshold"
            layout="stack"
            value={c.threshold}
            onChange={(v) => set("threshold", v)}
            options={[
              { value: "vague", label: "“Developers find it useful”" },
              { value: "measurable", label: "Cycle time down ≥25% vs baseline, no rise in defects" },
            ]}
          />
          <div className="space-y-2">
            <Toggle label="Capture baseline metrics before kickoff" checked={c.baseline} onChange={(v) => set("baseline", v)} />
            <Toggle label="Book the assessment dates now" checked={c.assessmentDate} onChange={(v) => set("assessmentDate", v)} />
            <Toggle label="Licences, SSO and security approval ready for day 1" checked={c.accessApproved} onChange={(v) => set("accessApproved", v)} />
          </div>
          <Button variant="primary" icon="play" className="w-full" onClick={run}>
            Simulate 30 days
          </Button>
        </div>

        <div className="space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <Checklist title="Pilot health" items={checks.map((h) => ({ label: h.label, done: h.ok }))} />
            <Checklist className="min-w-[14rem]" items={[{ label: "Simulate a healthy pilot through Day 30", done: healthySim }]} />
          </div>

          <div aria-live="polite" className={cn(stale && "opacity-50")}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="eyebrow">Activation timeline</p>
              <SimLabel kind="fictional" compact />
            </div>
            <ol className="relative space-y-4 border-l border-accent/40 pl-6">
              {PHASES.map((p) => (
                <li key={p.id} className="relative">
                  <span aria-hidden className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-accent bg-ink-950" />
                  <p className="font-display text-lg text-ivory">
                    {p.label} <span className="text-sm text-ivory-mute">· {p.objective}</span>
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {(events ?? [])
                      .filter((e) => e.phase === p.id)
                      .map((e, i) => (
                        <li key={i} className={cn("flex gap-2 rounded-[8px] border bg-ink-950 px-3 py-2 text-sm", SEV[e.severity].cls)}>
                          <Icon name={SEV[e.severity].icon} className={cn("mt-0.5 shrink-0", SEV_TEXT[e.severity])} />
                          <span>
                            <span className="sr-only">{SEV[e.severity].label}: </span>
                            {e.text}
                          </span>
                        </li>
                      ))}
                    {!events && <li className="text-sm text-ivory-mute">Not simulated yet.</li>}
                  </ul>
                </li>
              ))}
            </ol>
            {!events ? (
              <p className="mt-4 text-sm text-ivory-mute">Configure the charter, then simulate. Every event in the timeline follows from a setting.</p>
            ) : stale ? (
              <Feedback className="mt-4" tone="info" title="Charter changed">Simulate again to see the effect.</Feedback>
            ) : healthySim ? (
              <Feedback className="mt-4" tone="ok" title="A pilot that can make a decision">
                Focused, owned, measured against a baseline, with dates in diaries. The dip in week 1 was expected — and recovered.
              </Feedback>
            ) : (
              <Feedback className="mt-4" tone="bad" title={`${events.filter((e) => e.severity === "bad" || e.severity === "warn").length} problems surfaced`}>
                Each problem above traces back to a setting in the charter. Fix the causes, then run it again.
              </Feedback>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
