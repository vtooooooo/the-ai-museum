"use client";

import { useState } from "react";
import { Button, Checklist, ChoiceChips, CodeBlock, ExhibitPart, Feedback, Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  FAULTS,
  FEATURES,
  fileTree,
  isFixed,
  judgeSituations,
  SITUATIONS,
  skillFile,
  testSkill,
  type Feature,
  type Fixes,
  type Source,
} from "@/sim/g08/broken";
import type { ExhibitProps } from "../types";

export default function BrokenSkill({ onComplete }: ExhibitProps) {
  const [revealed, setRevealed] = useState<Source[]>([]);
  const [fixes, setFixes] = useState<Record<string, string>>({});
  const [test, setTest] = useState<ReturnType<typeof testSkill> | null>(null);
  const [answers, setAnswers] = useState<Record<string, Feature | undefined>>({});
  const [matchChecked, setMatchChecked] = useState(false);

  const fx = fixes as Fixes;
  const fixedCount = FAULTS.filter((f) => isFixed(fx, f.id)).length;
  const skillWorks = test?.ok === true;
  const sit = judgeSituations(answers);
  const matched = matchChecked && sit.allCorrect;
  useCompletion(skillWorks && matched, onComplete);

  const visibleFaults = FAULTS.filter((f) => revealed.includes(f.source));

  return (
    <div>
      <Checklist
        items={[
          { label: "Validator and debug log read", done: revealed.length === 2 },
          { label: `Faults fixed (${fixedCount}/5)`, done: fixedCount === 5 },
          { label: "Skill tested and working", done: skillWorks },
          { label: "Six situations matched", done: matched },
        ]}
      />
      <ExhibitPart
        number={1}
        title={<>&ldquo;The skill does nothing&rdquo;</>}
        intro="Alex copied Maya’s supplier-report skill into the ops repo, and now it never fires. Gather evidence, then fix each fault."
        className="mt-10"
      >
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-2">File tree</p>
            <pre className="overflow-x-auto py-2 font-mono text-sm leading-relaxed text-ivory-dim" aria-label="Skill file tree">
              {fileTree(fx).join("\n")}
            </pre>
          </div>
          <CodeBlock label="SKILL.md" code={skillFile(fx)} />
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button variant={revealed.includes("validator") ? "secondary" : "primary"} icon="eye" onClick={() => setRevealed((r) => (r.includes("validator") ? r : [...r, "validator"]))}>
            Run the validator
          </Button>
          <Button variant={revealed.includes("debug") ? "secondary" : "primary"} icon="eye" onClick={() => setRevealed((r) => (r.includes("debug") ? r : [...r, "debug"]))}>
            Read the debug log
          </Button>
        </div>

        {visibleFaults.length > 0 && (
          <ol className="mt-10 divide-y divide-line/60 border-t hairline">
            {visibleFaults.map((f) => {
              const fixed = isFixed(fx, f.id);
              const chosen = f.options.find((o) => o.id === fixes[f.id]);
              return (
                <li key={f.id} className="py-6">
                  <p className={cn("font-mono text-sm", fixed ? "text-ivory-mute line-through" : f.source === "validator" ? "text-warn" : "text-bad")}>{f.evidence}</p>
                  <p className="mt-2 flex items-center gap-2 font-display text-lg text-ivory">
                    {fixed && <Icon name="check" className="text-ok" />}
                    {f.title}
                  </p>
                  <ChoiceChips
                    className="mt-3"
                    legend={`Fix: ${f.title}`}
                    hideLegend
                    layout="stack"
                    value={fixes[f.id] ?? null}
                    onChange={(v) => {
                      setFixes((x) => ({ ...x, [f.id]: v }));
                      setTest(null);
                    }}
                    options={f.options.map((o) => ({ value: o.id, label: o.label }))}
                  />
                  {chosen && <p className={cn("mt-2 text-sm", chosen.correct ? "text-ok" : "text-bad")}>{chosen.why}</p>}
                </li>
              );
            })}
          </ol>
        )}

        <Button className="mt-8" variant="primary" icon="play" disabled={revealed.length === 0} onClick={() => setTest(testSkill(fx))}>
          Test the skill
        </Button>
        {test && (
          <Feedback className="mt-6" tone={test.ok ? "ok" : "bad"} title={test.ok ? "It works." : "Still broken"}>
            {test.message}
            {!test.ok && revealed.length < 2 && " Some faults only show up in the other evidence source."}
          </Feedback>
        )}
      </ExhibitPart>

      <ExhibitPart
        number={2}
        title="Is it even a skill?"
        intro="Half of “broken skills” were never meant to be skills. Match each need to the feature built for it."
        ready={skillWorks}
      >
        <ul className="divide-y divide-line/60 border-t hairline">
          {SITUATIONS.map((s) => {
            const r = sit.results.find((x) => x.id === s.id);
            return (
              <li key={s.id} className="py-5">
                <p className="mb-3 flex items-start gap-2 text-ivory">
                  {matchChecked && r?.answered && <Icon name={r.correct ? "check" : "cross"} className={cn("mt-1 shrink-0", r.correct ? "text-ok" : "text-bad")} />}
                  {s.text}
                </p>
                <ChoiceChips<Feature>
                  legend={s.text}
                  hideLegend
                  value={answers[s.id] ?? null}
                  onChange={(v) => {
                    setAnswers((a) => ({ ...a, [s.id]: v }));
                    setMatchChecked(false);
                  }}
                  options={(Object.keys(FEATURES) as Feature[]).map((f) => ({ value: f, label: FEATURES[f] }))}
                />
                {matchChecked && r?.correct && <p className="mt-2 text-sm text-ok">{s.why}</p>}
              </li>
            );
          })}
        </ul>
        <Button className="mt-6" variant="primary" disabled={!sit.allAnswered} onClick={() => setMatchChecked(true)}>
          Check matches
        </Button>
        {matchChecked && (
          <Feedback className="mt-6" tone={sit.allCorrect ? "ok" : "bad"} title={sit.allCorrect ? "Six needs, six tools." : `${sit.results.filter((r) => r.correct).length} of 6 matched.`}>
            {sit.allCorrect
              ? "CLAUDE.md is always on; skills load on demand; hooks enforce on events; MCP connects; slash commands are triggered by you; subagents work in isolation."
              : "Ask: always on, or on demand? Automatic, or typed by a person? Knowledge, a connection, or a separate worker?"}
          </Feedback>
        )}
      </ExhibitPart>
    </div>
  );
}
