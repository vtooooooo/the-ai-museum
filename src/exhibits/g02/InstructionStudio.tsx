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

function DraftSheet({ draft, label }: { draft: Draft; label: string }) {
  const bold = draft.headline.startsWith("**");
  return (
    <div className="rounded-[12px] border border-ivory/10 bg-ivory/[0.05] p-5">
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
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="grid gap-6 xl:grid-cols-2">
          {/* The brief */}
          <div className="rounded-[14px] border hairline bg-ink-950 p-5">
            <p className="eyebrow">Maya&rsquo;s request to Atlas</p>
            <div className="mt-3 space-y-2 text-sm">
              <p className="text-ivory">{VAGUE_REQUEST}</p>
              {added.map((i) => (
                <p key={i} className="animate-rise rounded-[8px] border-l-2 border-accent bg-accent-soft px-3 py-1.5 text-ivory-dim">
                  <span className="mr-1 font-mono text-xs text-accent">{INGREDIENTS[i].name}:</span>
                  {INGREDIENTS[i].text}
                </p>
              ))}
            </div>
            <p className="eyebrow mt-6 mb-2">Ingredients</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {ORDER.map((i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={brief[i]}
                  onClick={() => toggle(i)}
                  className={cn(
                    "flex min-h-11 items-center gap-2 rounded-[10px] border px-3 py-2 text-left text-sm transition-colors",
                    brief[i] ? "border-accent bg-accent-soft text-ivory" : "border-line bg-ink-850 text-ivory-dim hover:border-ivory-mute",
                  )}
                >
                  <Icon name={brief[i] ? "check" : "plus"} size={15} className={brief[i] ? "text-accent" : ""} />
                  {brief[i] ? `${INGREDIENTS[i].name} added` : `Add ${INGREDIENTS[i].name.toLowerCase()}`}
                </button>
              ))}
            </div>
          </div>

          {/* The draft */}
          <div className="space-y-4">
            <div aria-live="polite">
              <DraftSheet key={added.join()} draft={draft} label="Atlas's draft" />
            </div>
            <ul className="grid gap-1.5 text-sm" aria-label="Quality checks">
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
        <aside className="space-y-4">
          <Checklist
            items={[
              { label: `Add all five ingredients (${added.length}/5)`, done: all },
              { label: "Compare with the original draft", done: compared && all },
            ]}
          />
        </aside>
      </div>

      {last && (
        <Feedback tone="info" title={`${INGREDIENTS[last].name} → ${INGREDIENTS[last].fixes.toLowerCase()}`}>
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

      <section aria-labelledby="is-compare" className="border-t hairline pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="is-compare" className="font-display text-2xl text-ivory">Before and after</h3>
          <Button variant="primary" disabled={!all} onClick={() => setCompared(true)} icon="eye">
            Compare with the original
          </Button>
        </div>
        {!all && <p className="mt-2 text-sm text-ivory-mute">Available once all five ingredients are in the brief.</p>}
        {compared && all && (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <DraftSheet draft={draftFor(EMPTY_BRIEF)} label={`Before · “${VAGUE_REQUEST}”`} />
            <DraftSheet draft={draft} label="After · full brief" />
            <Feedback className="md:col-span-2" tone="ok" title="Same Atlas. Different brief.">
              {`${wordCount(draftFor(EMPTY_BRIEF))} generic words became ${wordCount(draft)} specific ones with a time, a place, a format and a call to action. Nothing about the model changed — only the description.`}
            </Feedback>
          </div>
        )}
      </section>
    </div>
  );
}
