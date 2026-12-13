"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { SimLabel } from "@/components/ui/SimLabel";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import { CABINET, CABINET_JOBS, CABINET_ORDER, judgeCabinet, SLOTS, toggleTool, type CabinetTool } from "@/sim/g04/cabinet";
import type { ExhibitProps } from "../types";

export default function ToolCabinet({ onComplete }: ExhibitProps) {
  const [loadout, setLoadout] = useState<CabinetTool[]>([]);
  const [tested, setTested] = useState(false);
  const judged = judgeCabinet(loadout);
  useCompletion(tested && judged.passed, onComplete);

  const full = loadout.length >= SLOTS;

  function toggle(t: CabinetTool) {
    setLoadout((l) => toggleTool(l, t));
    setTested(false);
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Cabinet */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="eyebrow">The cabinet</p>
            <SimLabel kind="course" compact />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {CABINET_ORDER.map((t) => {
              const on = loadout.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  aria-pressed={on}
                  disabled={!on && full}
                  onClick={() => toggle(t)}
                  aria-label={`${CABINET[t].name}: ${CABINET[t].does}${on ? " In the loadout." : ""}`}
                  className={cn(
                    "flex min-h-28 flex-col items-start gap-1.5 rounded-[12px] border p-3 text-left transition-colors disabled:opacity-40",
                    on ? "border-accent bg-accent-soft" : "border-line bg-ink-850 enabled:hover:border-accent/60",
                  )}
                >
                  <span className="flex w-full items-center justify-between">
                    <span className="font-medium text-ivory">{CABINET[t].name}</span>
                    <Icon name={on ? "check" : "plus"} size={15} className={on ? "text-accent" : "text-ivory-mute"} />
                  </span>
                  <span className="text-xs text-ivory-mute">{CABINET[t].does}</span>
                  <span className="mt-auto font-mono text-[0.65rem] uppercase tracking-wider text-ivory-mute">{CABINET[t].kind}</span>
                </button>
              );
            })}
          </div>
          {/* Slots */}
          <div className="mt-5 rounded-[14px] border border-accent/30 bg-ink-950 p-4">
            <p className="eyebrow">Atlas&rsquo;s tool belt · {loadout.length} of {SLOTS}</p>
            <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {Array.from({ length: SLOTS }, (_, i) => {
                const t = loadout[i];
                return (
                  <li key={i} className={cn("flex min-h-14 items-center justify-center rounded-[10px] border px-2 text-center text-sm", t ? "border-accent/60 text-ivory" : "border-dashed border-line text-ivory-mute")}>
                    {t ? CABINET[t].name : `Slot ${i + 1}`}
                  </li>
                );
              })}
            </ol>
            {full && <p className="mt-2 text-xs text-ivory-mute">Belt full. Select a tool in it to take it out.</p>}
          </div>
        </div>

        {/* Jobs */}
        <div>
          <p className="eyebrow">Five jobs · Atlas&rsquo;s limitations</p>
          <ul className="mt-3 space-y-2">
            {CABINET_JOBS.map((j) => {
              const r = judged.results.find((x) => x.id === j.id)!;
              return (
                <li key={j.id} className={cn("rounded-[12px] border bg-ink-850 p-3.5", tested ? (r.ok ? "border-ok/50" : "border-bad/50") : "border-line")}>
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium text-ivory">{j.title}</p>
                    {tested && <StatusPill tone={r.ok ? "ok" : "bad"}>{r.ok ? "Solvable" : "Can't do"}</StatusPill>}
                  </div>
                  <p className="mt-1 text-xs text-ivory-mute">{j.limitation}</p>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button variant="primary" disabled={loadout.length === 0} onClick={() => setTested(true)}>
              Test the loadout
            </Button>
          </div>
        </div>
      </div>

      {tested && (
        <Feedback tone={judged.passed ? "ok" : "bad"} title={judged.passed ? "All five jobs covered with four tools." : `${judged.solved} of ${judged.total} jobs solvable.`}>
          {judged.passed
            ? "Bash pulls double duty: it can run an analysis script and move files. Each tool turns a specific limitation into a capability."
            : judged.unused.length > 0
              ? `${judged.unused.map((t) => CABINET[t].name).join(" and ")} ${judged.unused.length > 1 ? "aren't" : "isn't"} earning ${judged.unused.length > 1 ? "their" : "its"} slot here. Which tool could cover two jobs?`
              : "Some jobs have no tool that can do them. Read each limitation: what kind of capability is missing?"}
        </Feedback>
      )}

      <Checklist
        items={[
          { label: "Choose up to four tools", done: loadout.length > 0 },
          { label: "Make all five jobs solvable", done: tested && judged.passed },
        ]}
      />
    </div>
  );
}
