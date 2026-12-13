"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ExhibitPart } from "@/components/ui/ExhibitPart";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  BRIEF,
  DECISIONS,
  ISSUE_TYPES,
  isReviewComplete,
  judgeReview,
  MEMO,
  type Decision,
  type IssueType,
} from "@/sim/g02/review";
import type { ExhibitProps } from "../types";

export default function ReviewRoom({ onComplete }: ExhibitProps) {
  const [flags, setFlags] = useState<Record<string, IssueType | undefined>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [decision, setDecision] = useState<Decision | null>(null);

  const judged = judgeReview(flags);
  useCompletion(isReviewComplete(flags, checked, decision), onComplete);
  const seg = MEMO.find((s) => s.id === selected);
  const flaggedCount = Object.values(flags).filter(Boolean).length;

  function flag(id: string, type: IssueType | undefined) {
    setFlags((f) => ({ ...f, [id]: type }));
    setChecked(false);
    setDecision(null);
  }

  return (
    <div>
      <Checklist
        items={[
          { label: `Find and name at least 4 of 5 problems`, done: checked && judged.enough },
          { label: "Make a responsible decision", done: checked && judged.enough && decision !== null && DECISIONS[decision].responsible },
        ]}
      />

      <ExhibitPart number={1} title="Review Atlas's memo" intro="Read it against the brief. Select any sentence that's wrong and name the problem." className="mt-10">
        <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
          {/* The brief */}
          <div className="text-sm">
            <p className="eyebrow">The brief · from {BRIEF.from}</p>
            <p className="mt-2 text-ivory">{BRIEF.text}</p>
            <p className="eyebrow mt-6 mb-2">Attachments (fictional)</p>
            <ul className="divide-y divide-line/60 font-mono text-xs text-ivory-dim">
              {BRIEF.attachments.map((a) => (
                <li key={a} className="py-2">{a}</li>
              ))}
            </ul>
          </div>

          {/* The memo */}
          <div>
            <div className="rounded-[6px] bg-ivory/[0.045] p-5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b hairline pb-3">
                <p className="font-display text-xl text-ivory">Supplier comparison: Kestrel vs Orion</p>
                <span className="text-xs text-ivory-mute">Drafted by Atlas · polished, confident</span>
              </div>
              <ol className="mt-3 space-y-1">
                {MEMO.map((s, i) => {
                  const f = flags[s.id];
                  const correct = checked && s.issue !== null && f === s.issue;
                  const wrong = checked && !!f && f !== s.issue;
                  const missed = checked && s.issue !== null && !f;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => setSelected(s.id)}
                        aria-pressed={selected === s.id}
                        aria-label={`Sentence ${i + 1}: ${s.text}${f ? `. Flagged as ${ISSUE_TYPES[f].name}` : ""}${correct ? ". Correct" : wrong ? ". Flag doesn't fit" : ""}`}
                        className={cn(
                          "w-full rounded-[6px] px-3 py-2 text-left text-[0.97rem] leading-relaxed transition-colors",
                          selected === s.id ? "bg-accent-soft" : f ? "bg-warn/[0.07]" : "hover:bg-ivory/[0.04]",
                        )}
                      >
                        <span className={cn("text-ivory", f && "underline decoration-warn/70 decoration-dotted underline-offset-4")}>{s.text}</span>
                        {f && (
                          <span className="ml-2 inline-flex align-middle">
                            <StatusPill tone={checked ? (correct ? "ok" : "bad") : "warn"}>{ISSUE_TYPES[f].name}</StatusPill>
                          </span>
                        )}
                        {checked && (correct || wrong) && <span className="mt-1 block text-xs text-ivory-mute">{correct ? s.explanation : s.issue ? "There is a problem here — but of a different kind." : "This sentence checks out against the brief."}</span>}
                        {missed && judged.enough && <span className="mt-1 block text-xs text-ivory-mute">Missed: {s.explanation}</span>}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {seg && (
              <div className="animate-rise mt-6 border-l-2 border-accent/60 pl-5">
                <p className="text-sm text-ivory-dim">
                  <span className="eyebrow mr-2">Flag</span>“{seg.text}”
                </p>
                <ChoiceChips<IssueType>
                  className="mt-3"
                  legend="What kind of problem is it?"
                  value={flags[seg.id] ?? null}
                  onChange={(v) => flag(seg.id, v)}
                  options={(Object.keys(ISSUE_TYPES) as IssueType[]).map((t) => ({ value: t, label: ISSUE_TYPES[t].name }))}
                />
                {flags[seg.id] && (
                  <Button className="mt-3" size="sm" variant="ghost" icon="cross" onClick={() => flag(seg.id, undefined)}>
                    Remove flag
                  </Button>
                )}
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button variant="primary" disabled={flaggedCount === 0} onClick={() => setChecked(true)}>
                Check my review
              </Button>
              <span className="text-sm text-ivory-mute">{flaggedCount} flagged</span>
            </div>
            {checked && (
              <Feedback className="mt-6" tone={judged.enough ? "ok" : "bad"} title={`${judged.found} of ${judged.total} problems found and named.`}>
                {judged.enough
                  ? judged.falseFlags > 0
                    ? `Good eye — though ${judged.falseFlags} flagged sentence${judged.falseFlags > 1 ? "s were" : " was"} actually fine.`
                    : "Every flag held up against the brief and the attachments."
                  : `Keep looking. Compare each number, currency and requirement with the brief.${judged.mistyped > 0 ? ` ${judged.mistyped} flag${judged.mistyped > 1 ? "s are" : " is"} on a real problem but named wrongly.` : ""}${judged.falseFlags > 0 ? ` ${judged.falseFlags} flagged sentence${judged.falseFlags > 1 ? "s are" : " is"} fine.` : ""}`}
              </Feedback>
            )}
          </div>
        </div>
      </ExhibitPart>

      {checked && judged.enough && (
        <section aria-labelledby="rr-decide" className="animate-rise mt-16 border-t hairline pt-10">
          <h2 id="rr-decide" className="font-display text-2xl text-ivory">
            <span className="mr-3 font-mono text-sm text-accent">02</span>Diligence: what happens to this memo?
          </h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {(Object.keys(DECISIONS) as Decision[]).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={decision === d}
                onClick={() => setDecision(d)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2.5 rounded-full border px-5 text-left transition-colors",
                  decision === d ? "border-accent bg-accent-soft text-ivory" : "border-line/70 text-ivory-dim hover:border-ivory-mute hover:text-ivory",
                )}
              >
                <Icon name={d === "ship" ? "arrow-right" : d === "revise" ? "reset" : "cross"} size={16} />
                <span className="font-medium">{DECISIONS[d].name}</span>
              </button>
            ))}
          </div>
          {decision && (
            <Feedback className="mt-6" tone={DECISIONS[decision].responsible ? "ok" : "warn"} title={DECISIONS[decision].responsible ? "Responsible call" : "Think again"}>
              {DECISIONS[decision].outcome}
            </Feedback>
          )}
        </section>
      )}
    </div>
  );
}
