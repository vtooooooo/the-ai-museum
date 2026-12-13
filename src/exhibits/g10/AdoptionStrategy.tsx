"use client";

import { useState } from "react";
import { Button, Checklist, ChoiceChips, ExhibitPart, Feedback, Icon, Meter, SimLabel } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  adjust,
  AREAS,
  BUDGET,
  evaluate,
  indicators,
  judgeRoles,
  PHASE_ORDER,
  PHASES,
  ROLE_STATEMENTS,
  total,
  type Allocation,
  type Area,
  type EnablerRole,
  type Phase,
} from "@/sim/g10/adoption";
import type { ExhibitProps } from "../types";

const AREA_ORDER: Area[] = ["technology", "people", "leadership", "governance"];
const ZERO: Allocation = { technology: 0, people: 0, leadership: 0, governance: 0 };

export default function AdoptionStrategy({ onComplete }: ExhibitProps) {
  const [passed, setPassed] = useState<Phase[]>([]);
  const [allocs, setAllocs] = useState<Partial<Record<Phase, Allocation>>>({});
  const [current, setCurrent] = useState<Allocation>(ZERO);
  const [result, setResult] = useState<ReturnType<typeof evaluate> | null>(null);
  const [roles, setRoles] = useState<Record<string, EnablerRole | undefined>>({});
  const [rolesChecked, setRolesChecked] = useState(false);

  const phase: Phase | null = PHASE_ORDER.find((p) => !passed.includes(p)) ?? null;
  const ind = indicators(passed, allocs);
  const r = judgeRoles(roles);
  const rolesDone = rolesChecked && r.allCorrect;
  useCompletion(passed.length === 3 && rolesDone, onComplete);

  function runPhase() {
    if (!phase) return;
    const res = evaluate(phase, current);
    setResult(res);
    if (res.pass) {
      setAllocs((a) => ({ ...a, [phase]: current }));
      setPassed((p) => [...p, phase]);
      setCurrent(ZERO);
    }
  }

  const remaining = BUDGET - total(current);

  return (
    <div>
      <Checklist
        items={[
          ...PHASE_ORDER.map((p) => ({ label: `${PHASES[p].name} passed`, done: passed.includes(p) })),
          { label: "Champions vs trainers matched", done: rolesDone },
        ]}
      />
      <ExhibitPart
        number={1}
        title="Three phases, one budget"
        intro="Sarah gives you 100 points of effort per phase. Spend them where each phase needs them most, and watch the indicators."
        className="mt-10"
      >
      <ol className="grid gap-6 sm:grid-cols-3" aria-label="Phases">
        {PHASE_ORDER.map((p) => (
          <li
            key={p}
            aria-current={p === phase ? "step" : undefined}
            className={cn(
              "border-t-2 pt-3",
              passed.includes(p) ? "border-ok/60" : p === phase ? "border-accent" : "border-line opacity-60",
            )}
          >
            <p className="eyebrow">{PHASES[p].timeline}</p>
            <p className="flex items-center gap-2 font-display text-lg text-ivory">
              {PHASES[p].name}
              {passed.includes(p) && <Icon name="check" className="text-ok" />}
            </p>
            <p className="text-xs text-ivory-mute">{PHASES[p].objective}</p>
          </li>
        ))}
      </ol>

      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="as-alloc">
          {phase ? (
            <>
              <h3 id="as-alloc" className="font-display text-xl text-ivory">
                {PHASES[phase].name}: allocate effort
              </h3>
              <p className="mt-1 text-sm text-ivory-mute" aria-live="polite">
                {remaining} of {BUDGET} points left
              </p>
              <ul className="mt-6 space-y-6">
                {AREA_ORDER.map((a) => (
                  <li key={a} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1">
                    <div>
                      <p className="text-ivory">{AREAS[a].name}</p>
                      <p className="text-xs text-ivory-mute">{AREAS[a].examples}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="secondary" icon="minus" aria-label={`Remove 10 from ${AREAS[a].name}`} disabled={current[a] === 0} onClick={() => setCurrent((c) => adjust(c, a, -1))} />
                      <span className="w-10 text-center font-mono text-lg text-ivory">{current[a]}</span>
                      <Button size="sm" variant="secondary" icon="plus" aria-label={`Add 10 to ${AREAS[a].name}`} disabled={remaining === 0} onClick={() => setCurrent((c) => adjust(c, a, 1))} />
                    </div>
                    <div className="col-span-2 h-2 overflow-hidden rounded-full bg-ink-800" aria-hidden>
                      <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${current[a]}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
              <Button className="mt-6" variant="primary" icon="play" disabled={remaining !== 0} onClick={runPhase}>
                Run {PHASES[phase].name}
              </Button>
            </>
          ) : (
            <h3 id="as-alloc" className="font-display text-xl text-ivory">All three phases complete</h3>
          )}
          {result && (
            <Feedback className="mt-6" tone={result.pass ? "ok" : "bad"} title={result.pass ? `${PHASES[passed[passed.length - 1] ?? "activation"].name} succeeded` : "This phase stalls"}>
              {result.pass ? (
                phase ? `Next: ${PHASES[phase].name}. Priorities change.` : "Nova has moved from activation to expansion."
              ) : (
                <ul className="list-disc space-y-1 pl-5">
                  {result.issues.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              )}
            </Feedback>
          )}
        </section>

        <aside className="space-y-5 hairline lg:border-l lg:pl-10" aria-label="Indicators">
          <div className="flex items-center justify-between gap-3">
            <p className="eyebrow">Indicators</p>
            <SimLabel kind="illustrative" compact />
          </div>
          <div className="space-y-3">
            <p className="text-sm text-ivory">Leading — early signals</p>
            <Meter label="Active users" value={ind.leading.activeUsers} max={100} valueText={`${ind.leading.activeUsers}%`} />
            <Meter label="Feature use" value={ind.leading.featureUse} max={100} valueText={`${ind.leading.featureUse}%`} />
            <Meter label="Engagement" value={ind.leading.engagement} max={100} valueText={`${ind.leading.engagement}%`} />
          </div>
          <div className="space-y-3 border-t hairline pt-4">
            <p className="text-sm text-ivory">Lagging — business results</p>
            <Meter label="Time saved" value={ind.lagging.timeSaved} max={100} tone="ok" valueText={`${ind.lagging.timeSaved}%`} />
            <Meter label="Quality" value={ind.lagging.quality} max={100} tone="ok" valueText={`${ind.lagging.quality}%`} />
            <Meter label="New capabilities" value={ind.lagging.newCapabilities} max={100} tone="ok" valueText={`${ind.lagging.newCapabilities}%`} />
            <Meter label="Business impact" value={ind.lagging.businessImpact} max={100} tone="ok" valueText={`${ind.lagging.businessImpact}%`} />
          </div>
          <p className="text-xs text-ivory-mute">Leading indicators move first. Lagging results follow — if the leading ones hold.</p>
        </aside>
      </div>

      </ExhibitPart>

      <ExhibitPart
        number={2}
        title="Champion or trainer?"
        intro="Both spread capability. They do it differently."
        ready={passed.length === 3}
      >
        <ul className="grid gap-x-10 md:grid-cols-2">
          {ROLE_STATEMENTS.map((s) => {
            const res = r.results.find((x) => x.id === s.id);
            return (
              <li key={s.id} className="border-t hairline py-5">
                <p className="mb-3 flex items-start gap-2 text-ivory">
                  {rolesChecked && res?.answered && <Icon name={res.correct ? "check" : "cross"} className={cn("mt-1 shrink-0", res.correct ? "text-ok" : "text-bad")} />}
                  {s.text}
                </p>
                <ChoiceChips<EnablerRole>
                  legend={s.text}
                  hideLegend
                  value={roles[s.id] ?? null}
                  onChange={(v) => {
                    setRoles((x) => ({ ...x, [s.id]: v }));
                    setRolesChecked(false);
                  }}
                  options={[
                    { value: "champion", label: "Champion" },
                    { value: "trainer", label: "Trainer" },
                  ]}
                />
              </li>
            );
          })}
        </ul>
        <Button className="mt-6" variant="primary" disabled={!r.allAnswered} onClick={() => setRolesChecked(true)}>
          Check roles
        </Button>
        {rolesChecked && (
          <Feedback className="mt-6" tone={r.allCorrect ? "ok" : "bad"} title={r.allCorrect ? "Culture and curriculum." : "Some mixed up."}>
            {r.allCorrect
              ? "Champions drive adoption from inside teams through peer support; trainers build fluency through structured education. You need both."
              : "Champions work alongside colleagues day to day. Trainers run structured, scheduled learning."}
          </Feedback>
        )}
      </ExhibitPart>
    </div>
  );
}
