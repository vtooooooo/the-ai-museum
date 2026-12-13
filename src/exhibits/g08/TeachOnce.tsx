"use client";

import { useState } from "react";
import { Button, Checklist, ChoiceChips, CodeBlock, ExhibitPart, Feedback, Icon, SimLabel } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  DESCRIPTIONS,
  FRAGMENTS,
  instructionsVerdict,
  isSkillReady,
  isTeachOnceComplete,
  MONTHS,
  NAMES,
  repetitionCount,
  REQUESTS,
  runTests,
  skillMarkdown,
  type DescriptionId,
  type Draft,
  type NameId,
} from "@/sim/g08/teachOnce";
import type { ExhibitProps } from "../types";

const FRAG_TEXT = Object.fromEntries(FRAGMENTS.map((f) => [f.id, f.text]));

export default function TeachOnce({ onComplete }: ExhibitProps) {
  const [draft, setDraft] = useState<Draft>({ name: null, description: null, fragments: [] });
  const [tested, setTested] = useState<DescriptionId | null>(null);

  const verdict = instructionsVerdict(draft.fragments);
  const nameInfo = NAMES.find((n) => n.id === draft.name);
  const ready = isSkillReady(draft);
  const done = isTeachOnceComplete(draft, tested);
  useCompletion(done, onComplete);

  const testResult = tested ? runTests(tested) : null;
  const testsCurrent = tested !== null && tested === draft.description;

  function toggleFragment(id: string) {
    setDraft((d) => ({ ...d, fragments: d.fragments.includes(id) ? d.fragments.filter((f) => f !== id) : [...d.fragments, id] }));
  }

  return (
    <div>
      <Checklist
        items={[
          { label: "Instructions: every repeated step, nothing else", done: verdict.ok },
          { label: "A clear, valid name", done: !!nameInfo?.valid },
          { label: "A description chosen", done: draft.description !== null },
          { label: "All four test requests behave correctly", done },
        ]}
      />
      <ExhibitPart
        number={1}
        title="What does Maya keep repeating?"
        intro="Three months of Maya’s messages to Atlas. Pick the lines that belong in permanent instructions, and leave the one-off chatter out."
        className="mt-10"
      >
        <div className="grid gap-8 md:grid-cols-3" aria-label="Maya's monthly messages">
          {MONTHS.map((m) => (
            <figure key={m.month} className="border-t hairline pt-4">
              <figcaption className="eyebrow">{m.month} · Maya → Atlas</figcaption>
              <ul className="mt-3 space-y-1.5 text-sm text-ivory-dim">
                {m.fragments.map((f) => (
                  <li key={f} className="leading-snug">
                    &ldquo;{FRAG_TEXT[f]}&rdquo;
                  </li>
                ))}
              </ul>
            </figure>
          ))}
        </div>

        <div className="mt-12">
          <p className="eyebrow mb-3">Select the lines that belong in the instructions</p>
          <div className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {FRAGMENTS.map((f) => {
              const on = draft.fragments.includes(f.id);
              const count = repetitionCount(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={on}
                  aria-label={`${f.text} Said ${count} ${count === 1 ? "time" : "times"}.`}
                  onClick={() => toggleFragment(f.id)}
                  className={cn(
                    "flex min-h-12 items-start gap-3 rounded-[8px] px-3 py-3 text-left text-sm transition-colors",
                    on ? "bg-accent-soft text-ivory" : "text-ivory-dim hover:bg-ivory/[0.04] hover:text-ivory",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border font-mono text-xs",
                      count === 3 ? "border-accent text-accent" : "border-line text-ivory-mute",
                    )}
                  >
                    {count}×
                  </span>
                  <span className="flex-1">{f.text}</span>
                  {on && <Icon name="check" className="mt-1 shrink-0 text-accent" />}
                </button>
              );
            })}
          </div>
          {draft.fragments.length > 0 && !verdict.ok && (
            <Feedback className="mt-6" tone="warn" title={verdict.noise.length ? "Something here won't be true next month" : "Steps still missing"}>
              {verdict.noise.length
                ? "A skill is applied every time it's used. One-off remarks (printers, birthdays, this month's exception) would be repeated forever."
                : `${verdict.missing.length} repeated step${verdict.missing.length === 1 ? " is" : "s are"} still missing — Maya says ${verdict.missing.length === 1 ? "it" : "them"} every month.`}
            </Feedback>
          )}
        </div>
      </ExhibitPart>

      <ExhibitPart
        number={2}
        title="Write the label on the spine"
        intro="Atlas reads only a skill’s name and description until a request matches. The description is how the skill is found."
        ready={verdict.ok}
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-8">
            <ChoiceChips<NameId>
              legend="Name"
              value={draft.name}
              onChange={(v) => setDraft((d) => ({ ...d, name: v }))}
              options={NAMES.map((n) => ({ value: n.id, label: <span className="font-mono">{n.id}</span> }))}
            />
            {nameInfo && (
              <Feedback tone={nameInfo.valid ? "ok" : "warn"} title={nameInfo.valid ? "Good name" : "Not quite"}>
                {nameInfo.note}
              </Feedback>
            )}
            <ChoiceChips<DescriptionId>
              legend="Description"
              layout="stack"
              value={draft.description}
              onChange={(v) => setDraft((d) => ({ ...d, description: v }))}
              options={(Object.keys(DESCRIPTIONS) as DescriptionId[]).map((id) => ({ value: id, label: DESCRIPTIONS[id] }))}
            />
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="eyebrow">.claude/skills/{nameInfo?.valid ? draft.name : "…"}/SKILL.md</p>
              <SimLabel kind="illustrative" compact />
            </div>
            <CodeBlock label="SKILL.md preview" code={skillMarkdown(draft)} />
          </div>
        </div>
      </ExhibitPart>

      <ExhibitPart
        number={3}
        title="Does it come off the shelf at the right time?"
        intro="Four requests arrive. A good skill triggers for the supplier report and stays on the shelf for everything else."
        ready={draft.description !== null}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" icon="play" disabled={!draft.description} onClick={() => setTested(draft.description)}>
            Run the four test requests
          </Button>
          {!ready && draft.description && <span className="text-sm text-ivory-mute">You can test now — but finish the instructions and name too.</span>}
        </div>
        {testResult && (
          <div className="mt-8 space-y-6" aria-live="polite">
            <ul className="grid gap-x-10 md:grid-cols-2">
              {REQUESTS.map((r) => {
                const res = testResult.results.find((x) => x.id === r.id);
                if (!res) return null;
                return (
                  <li
                    key={r.id}
                    className={cn("border-t hairline py-3 text-sm", !testsCurrent && "opacity-50")}
                  >
                    <p className="text-ivory">&ldquo;{r.text}&rdquo;</p>
                    <p className="mt-1 flex items-center gap-2 font-mono text-xs">
                      <Icon name={res.correct ? "check" : "cross"} className={res.correct ? "text-ok" : "text-bad"} />
                      <span className={res.correct ? "text-ok" : "text-bad"}>
                        {res.triggered ? "Skill triggered" : "Skill not used"}
                        {res.correct ? "" : r.shouldTrigger ? " — should have triggered" : " — false trigger"}
                      </span>
                    </p>
                  </li>
                );
              })}
            </ul>
            {!testsCurrent ? (
              <Feedback tone="info" title="The description changed">Run the tests again for the new description.</Feedback>
            ) : testResult.allCorrect ? (
              ready ? (
                <Feedback tone="ok" title="Taught once. Applied every month.">
                  The skill triggers on the report and the late-delivery question, and ignores the thank-you note and the sales report. Maya never has to re-explain it.
                </Feedback>
              ) : (
                <Feedback tone="warn" title="Matching works — the skill isn't finished">Check the instructions and the name in Parts 1 and 2.</Feedback>
              )
            ) : (
              <Feedback tone="bad" title={`${testResult.results.filter((r) => !r.correct).length} of 4 misfired`}>
                {tested === "vague"
                  ? "“Helps with reports” matches any report — including Sarah's sales report — and misses the late-delivery question entirely."
                  : "Too broad: it grabs anything mentioning a supplier, so the thank-you note gets a RAG table."}
              </Feedback>
            )}
          </div>
        )}
      </ExhibitPart>
    </div>
  );
}
