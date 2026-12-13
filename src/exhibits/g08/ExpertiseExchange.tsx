"use client";

import { useState } from "react";
import { Button, Checklist, ChoiceChips, CodeBlock, ExhibitPart, Feedback, Icon, SimLabel, Toggle } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  CONFLICT_VERSIONS,
  isExchangeComplete,
  judgePlacement,
  LEVELS,
  PRIORITY,
  runReviewer,
  SKILLS,
  TOOL_CONFIGS,
  winner,
  type Level,
  type SubagentRun,
  type ToolConfig,
} from "@/sim/g08/exchange";
import type { ExhibitProps } from "../types";

const LEVEL_ORDER: Level[] = ["personal", "project", "enterprise", "plugin"];

export default function ExpertiseExchange({ onComplete }: ExhibitProps) {
  const [levels, setLevels] = useState<Record<string, Level | undefined>>({});
  const [placementChecked, setPlacementChecked] = useState(false);
  const [conflictPick, setConflictPick] = useState<Level | null>(null);
  const [conflictAnswer, setConflictAnswer] = useState<Level | null>(null);
  const [preload, setPreload] = useState(false);
  const [tools, setTools] = useState<ToolConfig>("none");
  const [run, setRun] = useState<SubagentRun | null>(null);
  const [reviewerSucceeded, setReviewerSucceeded] = useState(false);

  const placement = judgePlacement(levels);
  const placementCorrect = placementChecked && placement.allCorrect;
  const correctWinner = winner(["enterprise", "personal", "project"]);
  const conflictSolved = conflictAnswer === correctWinner;
  useCompletion(isExchangeComplete({ placementCorrect, conflictAnswer, reviewerSucceeded }), onComplete);

  function runIt() {
    const r = runReviewer(preload, tools);
    setRun(r);
    if (r.ok) setReviewerSucceeded(true);
  }

  return (
    <div>
      <Checklist
        items={[
          { label: "Scenario 1 · four skills placed", done: placementCorrect },
          { label: "Scenario 2 · name conflict resolved", done: conflictSolved },
          { label: "Scenario 3 · reviewer subagent succeeds", done: reviewerSucceeded },
        ]}
      />

      <ExhibitPart
        number={1}
        title="Which reading room?"
        intro="Nova’s skills are multiplying. Decide where each of these four lives."
        className="mt-10"
      >
        <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2 xl:grid-cols-4" aria-hidden>
          {LEVEL_ORDER.map((l) => (
            <div key={l} className="border-l-2 border-accent/50 pl-3">
              <dt className="text-sm text-ivory">{LEVELS[l].name}</dt>
              <dd className="text-xs text-ivory-mute">{LEVELS[l].where}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-10 grid gap-x-10 md:grid-cols-2">
          {SKILLS.map((s) => {
            const res = placement.results.find((r) => r.id === s.id);
            return (
              <li key={s.id} className="border-t hairline py-5">
                <p className="flex items-center gap-2 font-display text-lg text-ivory">
                  {placementChecked && res?.answered && <Icon name={res.correct ? "check" : "cross"} className={res.correct ? "text-ok" : "text-bad"} />}
                  {s.title}
                </p>
                <p className="mb-3 text-sm text-ivory-mute">{s.detail}</p>
                <ChoiceChips<Level>
                  legend={`Where does “${s.title}” live?`}
                  hideLegend
                  value={levels[s.id] ?? null}
                  onChange={(v) => {
                    setLevels((a) => ({ ...a, [s.id]: v }));
                    setPlacementChecked(false);
                  }}
                  options={LEVEL_ORDER.map((l) => ({ value: l, label: LEVELS[l].name }))}
                />
                {placementChecked && res?.correct && <p className="mt-2 text-sm text-ok">{s.why}</p>}
              </li>
            );
          })}
        </ul>
        <Button className="mt-6" variant="primary" disabled={!placement.allAnswered} onClick={() => setPlacementChecked(true)}>
          Check placements
        </Button>
        {placementChecked && (
          <Feedback className="mt-6" tone={placement.allCorrect ? "ok" : "bad"} title={placement.allCorrect ? "Every skill in the right room." : "Not yet."}>
            {placement.allCorrect
              ? "Personal follows a person; project travels with the repository; enterprise sets standards for everyone; plugins share packages under their own namespace."
              : "Ask who needs each skill: one person, one codebase's team, the whole organisation, or a wider community?"}
          </Feedback>
        )}
      </ExhibitPart>

      <ExhibitPart
        number={2}
        title="Three books with the same title"
        intro={<>Three skills are all named <code className="font-mono text-ivory">supplier-report</code>. When Maya asks for the report, which one does Atlas use?</>}
        ready={placementCorrect}
      >
        <SimLabel kind="course" compact />
        <ul className="mt-6 grid gap-x-10 md:grid-cols-2">
          {CONFLICT_VERSIONS.map((v) => (
            <li key={v.label} className={cn("border-l-2 py-2 pl-4 my-2", v.level === "plugin" ? "border-line/50 opacity-80" : "border-line", conflictSolved && v.level === correctWinner && "border-ok")}>
              <p className="font-mono text-sm text-ivory">{v.label}</p>
              <p className="text-sm text-ivory-mute">&ldquo;{v.says}&rdquo;</p>
              {v.level === "plugin" && <p className="mt-1 text-xs text-ivory-mute">Namespaced, so it never collides.</p>}
            </li>
          ))}
        </ul>
        <ChoiceChips<Level>
          className="mt-8"
          legend="Which version runs?"
          value={conflictPick}
          onChange={setConflictPick}
          options={PRIORITY.map((l) => ({ value: l, label: LEVELS[l].name }))}
        />
        <Button className="mt-6" variant="primary" disabled={!conflictPick} onClick={() => setConflictAnswer(conflictPick)}>
          Resolve the conflict
        </Button>
        {conflictAnswer && (
          <Feedback className="mt-6" tone={conflictSolved ? "ok" : "bad"} title={conflictSolved ? "Enterprise wins." : `Not ${LEVELS[conflictAnswer].name}.`}>
            {conflictSolved
              ? "As the course describes it, priority runs enterprise → personal → project. Organisation standards (masking bank details) can't be overridden by a favourite chart colour. Give skills distinct names to avoid surprises."
              : "Think about who must be able to guarantee a rule: an individual, a repository — or the organisation?"}
          </Feedback>
        )}
      </ExhibitPart>

      <ExhibitPart
        number={3}
        title="Send a reviewer to the stacks"
        intro="Maya activated the supplier-report skill in her session. A reviewer subagent should now check the report overnight, using that skill and its validation script."
        ready={conflictSolved}
      >
        <div className="grid gap-10 lg:grid-cols-[22rem_minmax(0,1fr)]">
          <div className="space-y-6">
            <Toggle label="Preload supplier-report in the subagent" description="Listed in the subagent's configuration" checked={preload} onChange={setPreload} />
            <ChoiceChips<ToolConfig>
              legend="Skill tool settings"
              layout="stack"
              value={tools}
              onChange={setTools}
              options={(Object.keys(TOOL_CONFIGS) as ToolConfig[]).map((t) => ({ value: t, label: TOOL_CONFIGS[t].label }))}
            />
            <CodeBlock label="Frontmatter" code={`---\nname: supplier-report\n${TOOL_CONFIGS[tools].frontmatter}\n---`} />
            <Button variant="primary" icon="play" className="w-full" onClick={runIt}>
              Run the reviewer
            </Button>
          </div>
          <div className="rounded-[6px] bg-ivory/[0.045] p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] sm:p-8">
            <p className="eyebrow">Reviewer log</p>
            {run ? (
              <div aria-live="polite">
                <ol className="mt-3 space-y-2 font-mono text-sm text-ivory-dim">
                  {run.steps.map((s, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-ivory-mute">{String(i + 1).padStart(2, "0")}</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
                <Feedback className="mt-4" tone={run.ok ? "ok" : "bad"} title={run.ok ? "Review delivered" : "Review failed"}>
                  {run.verdict}
                </Feedback>
              </div>
            ) : (
              <p className="mt-3 flex items-center gap-2 text-sm text-ivory-mute">
                <Icon name="info" /> Configure, then run. Try it with the defaults first.
              </p>
            )}
          </div>
        </div>
      </ExhibitPart>
    </div>
  );
}
