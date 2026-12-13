"use client";

import { useState } from "react";
import { Button, Checklist, ChoiceChips, CodeBlock, Feedback, Icon, SimLabel } from "@/components/ui";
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
    <div className="space-y-12">
      <section aria-labelledby="to-part1">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 id="to-part1" className="font-display text-2xl text-ivory">Part 1 · What does Maya keep repeating?</h3>
            <p className="mt-1 max-w-2xl text-ivory-dim">
              Three months of Maya&rsquo;s messages to Atlas. Pick the lines that belong in a permanent set of instructions — and leave the one-off chatter out.
            </p>
          </div>
          <Checklist
            className="min-w-[17rem]"
            items={[
              { label: "Instructions: every repeated step, nothing else", done: verdict.ok },
              { label: "A clear, valid name", done: !!nameInfo?.valid },
              { label: "A description chosen", done: draft.description !== null },
              { label: "All four test requests behave correctly", done },
            ]}
          />
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3" aria-label="Maya's monthly messages">
          {MONTHS.map((m) => (
            <figure key={m.month} className="relative rounded-[14px] border hairline bg-ink-950 p-4">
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

        <div className="mt-8">
          <p className="eyebrow mb-3">Index cards · select to add to the instructions</p>
          <div className="grid gap-2 sm:grid-cols-2">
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
                    "flex min-h-12 items-start gap-3 rounded-[10px] border px-3 py-2.5 text-left text-sm transition-colors",
                    on ? "border-accent bg-accent-soft text-ivory" : "border-line bg-ink-850 text-ivory-dim hover:border-ivory-mute",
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
            <Feedback className="mt-4" tone="warn" title={verdict.noise.length ? "Something here won't be true next month" : "Steps still missing"}>
              {verdict.noise.length
                ? "A skill is applied every time it's used. One-off remarks (printers, birthdays, this month's exception) would be repeated forever."
                : `${verdict.missing.length} repeated step${verdict.missing.length === 1 ? " is" : "s are"} still missing — Maya says ${verdict.missing.length === 1 ? "it" : "them"} every month.`}
            </Feedback>
          )}
        </div>
      </section>

      <section aria-labelledby="to-part2" className="border-t hairline pt-8">
        <h3 id="to-part2" className="font-display text-2xl text-ivory">Part 2 · Write the label on the spine</h3>
        <p className="mt-1 max-w-2xl text-ivory-dim">
          Atlas only reads a skill&rsquo;s name and description until a request matches. The description is how the skill is found.
        </p>
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="space-y-6">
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
      </section>

      <section aria-labelledby="to-part3" className="border-t hairline pt-8">
        <h3 id="to-part3" className="font-display text-2xl text-ivory">Part 3 · Does it come off the shelf at the right time?</h3>
        <p className="mt-1 max-w-2xl text-ivory-dim">
          Four requests arrive. A good skill triggers for the supplier report — and stays on the shelf for everything else.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button variant="primary" icon="play" disabled={!draft.description} onClick={() => setTested(draft.description)}>
            Run the four test requests
          </Button>
          {!ready && draft.description && <span className="text-sm text-ivory-mute">You can test now — but finish the instructions and name too.</span>}
        </div>
        {testResult && (
          <div className="mt-5 space-y-2" aria-live="polite">
            <ul className="grid gap-2 md:grid-cols-2">
              {REQUESTS.map((r) => {
                const res = testResult.results.find((x) => x.id === r.id);
                if (!res) return null;
                return (
                  <li
                    key={r.id}
                    className={cn("rounded-[10px] border px-4 py-3 text-sm", res.correct ? "border-ok/40 bg-ok/5" : "border-bad/50 bg-bad/5", !testsCurrent && "opacity-50")}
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
      </section>
    </div>
  );
}
