"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { Feedback } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  draftFor,
  EMPTY_BRIEF,
  INGREDIENTS,
  isStudioComplete,
  ORDER,
  qualityChecks,
  VAGUE_REQUEST,
  wordCount,
  type Brief,
  type Draft,
  type Ingredient,
} from "@/sim/g02/instructions";
import type { ExhibitProps } from "../types";

function DraftSheet({ draft, label, plain = false }: { draft: Draft; label: string; plain?: boolean }) {
  const bold = draft.headline.startsWith("**");
  return (
    <div
      className={cn(
        plain ? "border-l-2 border-line pl-5" : "rounded-[6px] bg-ivory/[0.045] p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] sm:p-8",
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="eyebrow">{label}</p>
        <span className="font-mono text-xs text-ivory-mute">{wordCount(draft)} words</span>
      </div>
      <p className={cn("mt-3 font-display text-xl text-ivory", bold && "font-semibold")}>{draft.headline.replace(/\*\*/g, "")}</p>
      <div className="mt-2 space-y-1.5 text-[0.95rem] text-ivory-dim">
        {draft.lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
    </div>
  );
}

export default function InstructionStudio({ onComplete }: ExhibitProps) {
  const [brief, setBrief] = useState<Brief>(EMPTY_BRIEF);
  const [compared, setCompared] = useState(false);
  const [last, setLast] = useState<Ingredient | null>(null);

  const added = ORDER.filter((i) => brief[i]);
  const all = added.length === ORDER.length;
  useCompletion(isStudioComplete(brief, compared), onComplete);

  const draft = draftFor(brief);
  const checks = qualityChecks(brief);

  function toggle(i: Ingredient) {
    setBrief((b) => ({ ...b, [i]: !b[i] }));
    setLast(brief[i] ? null : i);
    if (brief[i]) setCompared(false);
  }

  return (
    <div>
      <Checklist
        items={[
          { label: `Add all five ingredients (${added.length}/5)`, done: all },
          { label: "Compare with the original draft", done: compared && all },
        ]}
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* The brief */}
        <section aria-label="The brief">
          <p className="eyebrow">Maya&rsquo;s request to Atlas</p>
          <p className="mt-3 font-display text-2xl leading-snug text-ivory">“{VAGUE_REQUEST}”</p>
          <div className="mt-4 space-y-2">
            {added.map((i) => (
              <p key={i} className="animate-rise border-l-2 border-accent/70 pl-4 text-ivory-dim">
                <span className="mr-1.5 font-mono text-xs text-accent">{INGREDIENTS[i].name}:</span>
                {INGREDIENTS[i].text}
              </p>
            ))}
          </div>
          <p className="eyebrow mt-8 mb-3">Add to the brief</p>
          <div className="flex flex-wrap gap-2">
            {ORDER.map((i) => (
              <button
                key={i}
                type="button"
                aria-pressed={brief[i]}
                onClick={() => toggle(i)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors",
                  brief[i] ? "border-accent bg-accent-soft text-ivory" : "border-line/70 text-ivory-dim hover:border-ivory-mute hover:text-ivory",
                )}
              >
                <Icon name={brief[i] ? "check" : "plus"} size={15} className={brief[i] ? "text-accent" : ""} />
                {brief[i] ? `${INGREDIENTS[i].name} added` : `Add ${INGREDIENTS[i].name.toLowerCase()}`}
              </button>
            ))}
          </div>
          {last && (
            <Feedback className="mt-6" tone="info" title={`${INGREDIENTS[last].name} → ${INGREDIENTS[last].fixes.toLowerCase()}`}>
              {
                {
                  goal: "With a purpose, Atlas knows who the message is for and what it should achieve.",
                  context: "Real facts replace generic filler: time, place and topic now come from Maya, not from guesswork.",
                  constraints: "A length and tone limit cut the rambling. Constraints narrow the space of acceptable answers.",
                  example: "Showing the house format gave Atlas a structure to match.",
                  success: "Success criteria make ‘done’ checkable — for Atlas and for whoever reviews the draft.",
                }[last]
              }
            </Feedback>
          )}
        </section>

        {/* The draft */}
        <div className="space-y-5">
          <div aria-live="polite">
            <DraftSheet key={added.join()} draft={draft} label="Atlas's draft" />
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm" aria-label="Quality checks">
            {checks.map((c) => (
              <li key={c.id} className={cn("flex items-center gap-2", c.met ? "text-ok" : "text-ivory-mute")}>
                <Icon name={c.met ? "check" : "cross"} size={14} />
                <span className={c.met ? "text-ivory" : ""}>{c.label}</span>
                <span className="sr-only">{c.met ? "met" : "not met"}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section aria-labelledby="is-compare" className="mt-16 border-t hairline pt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="is-compare" className="font-display text-2xl text-ivory">Before and after</h2>
          <Button variant="primary" disabled={!all} onClick={() => setCompared(true)} icon="eye">
            Compare with the original
          </Button>
        </div>
        {!all && <p className="mt-2 text-sm text-ivory-mute">Available once all five ingredients are in the brief.</p>}
        {compared && all && (
          <div className="animate-rise mt-8 grid gap-10 md:grid-cols-2">
            <DraftSheet plain draft={draftFor(EMPTY_BRIEF)} label={`Before · “${VAGUE_REQUEST}”`} />
            <DraftSheet plain draft={draft} label="After · full brief" />
            <Feedback className="md:col-span-2" tone="ok" title="Same Atlas. Different brief.">
              {`${wordCount(draftFor(EMPTY_BRIEF))} generic words became ${wordCount(draft)} specific ones with a time, a place, a format and a call to action. Nothing about the model changed — only the description.`}
            </Feedback>
          </div>
        )}
      </section>
    </div>
  );
}
