"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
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
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        {/* The brief */}
        <aside className="space-y-4">
          <div className="rounded-[12px] border hairline bg-ink-950 p-5">
            <p className="eyebrow">The brief · from {BRIEF.from}</p>
            <p className="mt-2 text-sm text-ivory">{BRIEF.text}</p>
            <p className="eyebrow mt-4 mb-1.5">Attachments (fictional)</p>
            <ul className="space-y-1.5 font-mono text-xs text-ivory-dim">
              {BRIEF.attachments.map((a) => (
                <li key={a} className="rounded bg-ink-850 px-2 py-1.5">{a}</li>
              ))}
            </ul>
          </div>
          <Checklist
            items={[
              { label: `Find and name at least 4 of 5 problems`, done: checked && judged.enough },
              { label: "Make a responsible decision", done: checked && judged.enough && decision !== null && DECISIONS[decision].responsible },
            ]}
          />
        </aside>

        {/* The memo */}
        <div>
          <div className="rounded-[14px] border border-ivory/10 bg-ivory/[0.05] p-5 sm:p-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b hairline pb-3">
              <p className="font-display text-xl text-ivory">Supplier comparison: Kestrel vs Orion</p>
              <span className="text-xs text-ivory-mute">Drafted by Atlas · polished, confident</span>
            </div>
            <p className="mt-3 text-xs text-ivory-mute">Select any sentence to flag it.</p>
            <ol className="mt-2 space-y-1">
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
                        "w-full rounded-[8px] border px-3 py-2 text-left text-[0.97rem] leading-relaxed transition-colors",
                        selected === s.id ? "border-accent bg-accent-soft" : "border-transparent hover:border-line",
                        f && "bg-warn/[0.07]",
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
            <div className="mt-4 rounded-[12px] border border-accent/40 p-4">
              <p className="text-sm text-ivory">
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
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary" disabled={flaggedCount === 0} onClick={() => setChecked(true)}>
          Check my review
        </Button>
        <span className="text-sm text-ivory-mute">{flaggedCount} flagged</span>
      </div>
      {checked && (
        <Feedback tone={judged.enough ? "ok" : "bad"} title={`${judged.found} of ${judged.total} problems found and named.`}>
          {judged.enough
            ? judged.falseFlags > 0
              ? `Good eye — though ${judged.falseFlags} flagged sentence${judged.falseFlags > 1 ? "s were" : " was"} actually fine.`
              : "Every flag held up against the brief and the attachments."
            : `Keep looking. Compare each number, currency and requirement with the brief.${judged.mistyped > 0 ? ` ${judged.mistyped} flag${judged.mistyped > 1 ? "s are" : " is"} on a real problem but named wrongly.` : ""}${judged.falseFlags > 0 ? ` ${judged.falseFlags} flagged sentence${judged.falseFlags > 1 ? "s are" : " is"} fine.` : ""}`}
        </Feedback>
      )}

      {checked && judged.enough && (
        <section aria-labelledby="rr-decide" className="border-t hairline pt-6">
          <h3 id="rr-decide" className="font-display text-2xl text-ivory">Diligence: what happens to this memo?</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {(Object.keys(DECISIONS) as Decision[]).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={decision === d}
                onClick={() => setDecision(d)}
                className={cn(
                  "flex min-h-16 items-center gap-3 rounded-[12px] border p-4 text-left transition-colors",
                  decision === d ? "border-accent bg-accent-soft text-ivory" : "border-line bg-ink-850 text-ivory-dim hover:border-ivory-mute",
                )}
              >
                <Icon name={d === "ship" ? "arrow-right" : d === "revise" ? "reset" : "cross"} />
                <span className="font-medium">{DECISIONS[d].name}</span>
              </button>
            ))}
          </div>
          {decision && (
            <Feedback className="mt-4" tone={DECISIONS[decision].responsible ? "ok" : "warn"} title={DECISIONS[decision].responsible ? "Responsible call" : "Think again"}>
              {DECISIONS[decision].outcome}
            </Feedback>
          )}
        </section>
      )}
    </div>
  );
}
