"use client";

import { useState } from "react";
import { Button, Checklist, ChoiceChips, Feedback, SortBoard, type Tone } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import { CONTROLS, controlsVerdict, DUTIES, judgeDuties, ROLES, type RoleId } from "@/sim/g10/blueprint";
import type { ExhibitProps } from "../types";

function Building({ choices }: { choices: Record<string, string | undefined> }) {
  const floors = [...CONTROLS].reverse();
  return (
    <svg viewBox="0 0 200 260" className="h-auto w-full max-w-[15rem]" role="img" aria-label="Nova headquarters: each floor lights up when its control is set soundly">
      <defs>
        <linearGradient id="bp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.05" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="200" height="260" fill="url(#bp-sky)" />
      <line x1="0" y1="250" x2="200" y2="250" stroke="var(--accent)" strokeOpacity="0.6" />
      <rect x="52" y="20" width="96" height="230" fill="var(--color-ink-900)" stroke="var(--color-line)" />
      <rect x="96" y="6" width="4" height="14" fill="var(--color-line)" />
      {floors.map((c, i) => {
        const opt = c.options.find((o) => o.id === choices[c.id]);
        const y = 28 + i * 31;
        const fill = !opt ? "var(--color-ink-800)" : opt.sound ? "var(--accent)" : "var(--color-bad)";
        return (
          <g key={c.id}>
            {[0, 1, 2, 3].map((w) => (
              <rect key={w} x={60 + w * 21} y={y} width="16" height="20" rx="1.5" fill={fill} fillOpacity={opt ? (opt.sound ? 0.85 : 0.6) : 1} />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

export default function EnterpriseBlueprint({ onComplete }: ExhibitProps) {
  const [assignment, setAssignment] = useState<Record<string, string | undefined>>({});
  const [checked, setChecked] = useState(false);
  const [choices, setChoices] = useState<Record<string, string | undefined>>({});

  const duties = judgeDuties(assignment);
  const rolesDone = checked && duties.allCorrect;
  const controls = controlsVerdict(choices);
  useCompletion(rolesDone && controls.allSound, onComplete);

  const verdicts: Record<string, Tone | undefined> = checked ? Object.fromEntries(duties.results.map((r) => [r.id, r.correct ? "ok" : "bad"])) : {};

  return (
    <div className="space-y-12">
      <section aria-labelledby="eb-part1">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 id="eb-part1" className="font-display text-2xl text-ivory">Part 1 · Staff the adoption team</h3>
            <p className="mt-1 max-w-2xl text-ivory-dim">Enterprise adoption is cross-functional. Give each responsibility to the role that owns it.</p>
          </div>
          <Checklist
            className="min-w-[16rem]"
            items={[
              { label: "Five roles staffed correctly", done: rolesDone },
              { label: `Seven controls set soundly (${controls.soundCount}/7)`, done: controls.allSound },
            ]}
          />
        </div>
        <SortBoard
          className="mt-6"
          items={DUTIES.map((d) => ({ id: d.id, name: d.text, label: d.text }))}
          bins={(Object.keys(ROLES) as RoleId[]).map((r) => ({ id: r, name: ROLES[r], label: ROLES[r] }))}
          assignment={assignment}
          onAssign={(item, bin) => {
            setAssignment((a) => ({ ...a, [item]: bin ?? undefined }));
            setChecked(false);
          }}
          verdicts={verdicts}
        />
        <Button className="mt-5" variant="primary" disabled={!duties.allPlaced} onClick={() => setChecked(true)}>
          Check the team
        </Button>
        {checked && (
          <Feedback className="mt-4" tone={duties.allCorrect ? "ok" : "bad"} title={duties.allCorrect ? "The team is in place." : `${duties.correctCount} of 5 correct.`}>
            {duties.allCorrect
              ? "A sponsor for the why, a project manager for the plan, IT for the plumbing, enablement for skills, and communications for the story."
              : "Each role owns one thing. Who has the authority? Who runs the plan? Who configures systems? Who teaches? Who tells the story?"}
          </Feedback>
        )}
      </section>

      <section aria-labelledby="eb-part2" className="border-t hairline pt-8">
        <h3 id="eb-part2" className="font-display text-2xl text-ivory">Part 2 · Fit out the building</h3>
        <p className="mt-1 max-w-2xl text-ivory-dim">
          Think of the AI platform as Nova&rsquo;s headquarters. Set each control the way a careful facilities team would.
        </p>
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_13rem]">
          <ol className="grid gap-4 xl:grid-cols-2">
            {CONTROLS.map((c) => {
              const opt = c.options.find((o) => o.id === choices[c.id]);
              return (
                <li key={c.id} className={cn("rounded-[14px] border p-4", opt ? (opt.sound ? "border-ok/40" : "border-bad/50") : "border-line bg-ink-950")}>
                  <p className="font-display text-lg text-ivory">{c.name}</p>
                  <p className="text-sm italic text-ivory-mute">{c.analogy}</p>
                  <ChoiceChips
                    className="mt-3"
                    legend={c.name}
                    hideLegend
                    layout="stack"
                    value={choices[c.id] ?? null}
                    onChange={(v) => setChoices((x) => ({ ...x, [c.id]: v }))}
                    options={c.options.map((o) => ({ value: o.id, label: o.label }))}
                  />
                  {opt && <p className={cn("mt-2 text-sm", opt.sound ? "text-ok" : "text-bad")}>{opt.consequence}</p>}
                </li>
              );
            })}
          </ol>
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Building choices={choices} />
            <p className="mt-2 text-xs text-ivory-mute">Top floor: launch message. Ground floor: sign-on.</p>
          </div>
        </div>
        {controls.allSet && (
          <Feedback className="mt-5" tone={controls.allSound ? "ok" : "warn"} title={controls.allSound ? "Ready to open the doors." : `${7 - controls.soundCount} control${7 - controls.soundCount === 1 ? "" : "s"} would cause trouble`}>
            {controls.allSound
              ? "Identity, access, data and spend are managed centrally — and the launch tells people why, where to get help and what to expect."
              : "Red floors are the risky settings. Each one has a consequence above."}
          </Feedback>
        )}
      </section>
    </div>
  );
}
