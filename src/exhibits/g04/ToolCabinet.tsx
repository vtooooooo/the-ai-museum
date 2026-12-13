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
    <div>
      <Checklist
        items={[
          { label: "Choose up to four tools", done: loadout.length > 0 },
          { label: "Make all five jobs solvable", done: tested && judged.passed },
        ]}
      />

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Cabinet */}
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="eyebrow">The cabinet</p>
            <SimLabel kind="course" compact />
          </div>
          <ul className="mt-3 divide-y divide-line/60 border-y hairline">
            {CABINET_ORDER.map((t) => {
              const on = loadout.includes(t);
              return (
                <li key={t}>
                  <button
                    type="button"
                    aria-pressed={on}
                    disabled={!on && full}
                    onClick={() => toggle(t)}
                    aria-label={`${CABINET[t].name}: ${CABINET[t].does}${on ? " In the loadout." : ""}`}
                    className={cn(
                      "flex min-h-14 w-full items-center gap-4 rounded-[6px] px-3 py-3 text-left transition-colors disabled:opacity-40",
                      on ? "bg-accent-soft" : "enabled:hover:bg-ivory/[0.04]",
                    )}
                  >
                    <Icon name={on ? "check" : "plus"} size={16} className={on ? "shrink-0 text-accent" : "shrink-0 text-ivory-mute"} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-ivory">{CABINET[t].name}</span>
                      <span className="block text-sm text-ivory-mute">{CABINET[t].does}</span>
                    </span>
                    <span className="hidden font-mono text-xs uppercase tracking-wider text-ivory-mute sm:block">{CABINET[t].kind}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {/* Slots */}
          <div className="mt-8">
            <p className="eyebrow">Atlas&rsquo;s tool belt · {loadout.length} of {SLOTS}</p>
            <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {Array.from({ length: SLOTS }, (_, i) => {
                const t = loadout[i];
                return (
                  <li key={i} className={cn("flex min-h-12 items-center justify-center rounded-full border px-3 text-center text-sm", t ? "border-accent bg-accent-soft text-ivory" : "border-dashed border-line/70 text-ivory-mute")}>
                    {t ? CABINET[t].name : `Slot ${i + 1}`}
                  </li>
                );
              })}
            </ol>
            {full && <p className="mt-2 text-sm text-ivory-mute">Belt full. Select a tool in it to take it out.</p>}
          </div>
        </div>

        {/* Jobs */}
        <div>
          <p className="eyebrow">Five jobs · Atlas&rsquo;s limitations</p>
          <ul className="mt-3 divide-y divide-line/60 border-y hairline">
            {CABINET_JOBS.map((j) => {
              const r = judged.results.find((x) => x.id === j.id)!;
              return (
                <li key={j.id} className={cn("border-l-2 py-3.5 pl-3", tested ? (r.ok ? "border-l-ok/70" : "border-l-bad/70") : "border-l-transparent")}>
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium text-ivory">{j.title}</p>
                    {tested && <StatusPill tone={r.ok ? "ok" : "bad"}>{r.ok ? "Solvable" : "Can't do"}</StatusPill>}
                  </div>
                  <p className="mt-1 text-sm text-ivory-mute">{j.limitation}</p>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button variant="primary" disabled={loadout.length === 0} onClick={() => setTested(true)}>
              Test the loadout
            </Button>
          </div>
          {tested && (
            <Feedback className="mt-6" tone={judged.passed ? "ok" : "bad"} title={judged.passed ? "All five jobs covered with four tools." : `${judged.solved} of ${judged.total} jobs solvable.`}>
              {judged.passed
                ? "Bash pulls double duty: it can run an analysis script and move files. Each tool turns a specific limitation into a capability."
                : judged.unused.length > 0
                  ? `${judged.unused.map((t) => CABINET[t].name).join(" and ")} ${judged.unused.length > 1 ? "aren't" : "isn't"} earning ${judged.unused.length > 1 ? "their" : "its"} slot here. Which tool could cover two jobs?`
                  : "Some jobs have no tool that can do them. Read each limitation: what kind of capability is missing?"}
            </Feedback>
          )}
        </div>
      </div>
    </div>
  );
}
