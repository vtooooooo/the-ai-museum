"use client";

import { useState } from "react";
import { Button, Checklist, ChoiceChips, CodeBlock, Feedback, Icon } from "@/components/ui";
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
    <div className="space-y-12">
      <section aria-labelledby="bs-part1">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 id="bs-part1" className="font-display text-2xl text-ivory">Part 1 · &ldquo;The skill does nothing&rdquo;</h3>
            <p className="mt-1 max-w-2xl text-ivory-dim">
              Alex copied Maya&rsquo;s supplier-report skill into the ops repo. When Maya asks for the report, nothing happens. Gather evidence, then fix each fault.
            </p>
          </div>
          <Checklist
            className="min-w-[16rem]"
            items={[
              { label: "Validator and debug log read", done: revealed.length === 2 },
              { label: `Faults fixed (${fixedCount}/5)`, done: fixedCount === 5 },
              { label: "Skill tested and working", done: skillWorks },
              { label: "Six situations matched", done: matched },
            ]}
          />
        </div>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-2">File tree</p>
            <pre className="overflow-x-auto rounded-[10px] border hairline bg-ink-950 p-4 font-mono text-sm leading-relaxed text-ivory-dim" aria-label="Skill file tree">
              {fileTree(fx).join("\n")}
            </pre>
          </div>
          <CodeBlock label="SKILL.md" code={skillFile(fx)} />
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button variant={revealed.includes("validator") ? "secondary" : "primary"} icon="eye" onClick={() => setRevealed((r) => (r.includes("validator") ? r : [...r, "validator"]))}>
            Run the validator
          </Button>
          <Button variant={revealed.includes("debug") ? "secondary" : "primary"} icon="eye" onClick={() => setRevealed((r) => (r.includes("debug") ? r : [...r, "debug"]))}>
            Read the debug log
          </Button>
        </div>

        {visibleFaults.length > 0 && (
          <ol className="mt-6 space-y-4">
            {visibleFaults.map((f) => {
              const fixed = isFixed(fx, f.id);
              const chosen = f.options.find((o) => o.id === fixes[f.id]);
              return (
                <li key={f.id} className={cn("rounded-[14px] border p-4", fixed ? "border-ok/50 bg-ok/5" : "border-line bg-ink-950")}>
                  <p className={cn("font-mono text-sm", fixed ? "text-ivory-mute line-through" : f.source === "validator" ? "text-warn" : "text-bad")}>{f.evidence}</p>
                  <p className="mt-2 flex items-center gap-2 text-ivory">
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

        <Button className="mt-6" variant="primary" icon="play" disabled={revealed.length === 0} onClick={() => setTest(testSkill(fx))}>
          Test the skill
        </Button>
        {test && (
          <Feedback className="mt-4" tone={test.ok ? "ok" : "bad"} title={test.ok ? "It works." : "Still broken"}>
            {test.message}
            {!test.ok && revealed.length < 2 && " Some faults only show up in the other evidence source."}
          </Feedback>
        )}
      </section>

      <section aria-labelledby="bs-part2" className="border-t hairline pt-8">
        <h3 id="bs-part2" className="font-display text-2xl text-ivory">Part 2 · Is it even a skill?</h3>
        <p className="mt-1 max-w-2xl text-ivory-dim">Half of &ldquo;broken skills&rdquo; were never meant to be skills. Match each need to the feature built for it.</p>
        <div className="mt-5 space-y-5">
          {SITUATIONS.map((s) => {
            const r = sit.results.find((x) => x.id === s.id);
            return (
              <div key={s.id} className={cn("rounded-[10px] border p-4", matchChecked && r?.correct ? "border-ok/50" : matchChecked && r?.answered ? "border-bad/50" : "border-line")}>
                <p className="mb-3 text-ivory">{s.text}</p>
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
              </div>
            );
          })}
        </div>
        <Button className="mt-5" variant="primary" disabled={!sit.allAnswered} onClick={() => setMatchChecked(true)}>
          Check matches
        </Button>
        {matchChecked && (
          <Feedback className="mt-4" tone={sit.allCorrect ? "ok" : "bad"} title={sit.allCorrect ? "Six needs, six tools." : `${sit.results.filter((r) => r.correct).length} of 6 matched.`}>
            {sit.allCorrect
              ? "CLAUDE.md is always on; skills load on demand; hooks enforce on events; MCP connects; slash commands are triggered by you; subagents work in isolation."
              : "Ask: always on, or on demand? Automatic, or typed by a person? Knowledge, a connection, or a separate worker?"}
          </Feedback>
        )}
      </section>
    </div>
  );
}
