"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ExhibitPart } from "@/components/ui/ExhibitPart";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { CharacterGlyph } from "@/components/museum/CharacterGlyph";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  BEHAVIOUR_LABELS,
  BRIEFING_INTRO,
  BRIEFING_OUTRO,
  CLAIMS,
  DRAWERS,
  judgeClaims,
  judgeSpecimens,
  SPECIMENS,
  type Behaviour,
  type DrawerId,
  type Verdict,
} from "@/sim/g01/confidence";
import type { ExhibitProps } from "../types";

const DRAWER_ORDER: DrawerId[] = ["registry", "deliveries", "certifications"];

export default function ConfidenceTrap({ onComplete }: ExhibitProps) {
  const [active, setActive] = useState<string>(CLAIMS[0]!.id);
  const [verdicts, setVerdicts] = useState<Record<string, Verdict | undefined>>({});
  const [checked, setChecked] = useState(false);
  const [drawer, setDrawer] = useState<DrawerId>("registry");
  const [answers, setAnswers] = useState<Record<string, Behaviour | undefined>>({});
  const [specChecked, setSpecChecked] = useState(false);
  const tabsId = useId();

  const judged = judgeClaims(verdicts);
  const claimsDone = checked && judged.allCorrect;
  const spec = judgeSpecimens(answers);
  const specDone = specChecked && spec.allCorrect;
  useCompletion(claimsDone && specDone, onComplete);

  const activeClaim = CLAIMS.find((c) => c.id === active)!;
  const resultFor = (id: string) => judged.results.find((r) => r.id === id);

  function setVerdict(id: string, v: Verdict) {
    setVerdicts((prev) => ({ ...prev, [id]: v }));
    setChecked(false);
  }

  return (
    <div>
      <Checklist
        items={[
          { label: "Judge all six claims correctly", done: claimsDone },
          { label: "Name all four behaviours", done: specDone },
        ]}
      />

      <ExhibitPart
        number={1}
        title="Check the briefing"
        intro="Select a claim, open the record drawers, and decide whether the evidence supports it."
        className="mt-10"
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          {/* The memo: the one object on the table */}
          <div className="rounded-[6px] bg-ivory/[0.045] p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] sm:p-8">
            <div className="flex items-center gap-3">
              <CharacterGlyph id="atlas" size={32} atlasLevel={1} />
              <p className="text-sm text-ivory-mute">
                <span className="font-semibold text-ivory">Atlas</span> · briefing on Kestrel Alloys (fictional supplier)
              </p>
            </div>
            <p className="mt-5 text-ivory-dim">{BRIEFING_INTRO}</p>
            <ol className="mt-3 space-y-1">
              {CLAIMS.map((c, i) => {
                const v = verdicts[c.id];
                const r = resultFor(c.id);
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setActive(c.id)}
                      aria-pressed={active === c.id}
                      aria-label={`Claim ${i + 1}: ${c.text}${v ? `. Your verdict: ${v}` : ". Not yet judged"}${checked && r ? (r.correct ? ". Correct" : ". Incorrect") : ""}`}
                      className={cn(
                        "w-full rounded-[6px] px-3 py-2 text-left text-[0.97rem] transition-colors",
                        active === c.id ? "bg-accent-soft text-ivory" : "text-ivory hover:bg-ivory/[0.04]",
                      )}
                    >
                      <span className="mr-2 font-mono text-xs text-accent">{i + 1}</span>
                      <span className={cn(v === "unsupported" && "decoration-bad/70 decoration-wavy underline underline-offset-4")}>{c.text}</span>
                      <span className="ml-2 inline-flex gap-1 align-middle">
                        {v && !checked && <StatusPill tone="neutral">{v === "supported" ? "Supported" : "Not supported"}</StatusPill>}
                        {checked && r && <StatusPill tone={r.correct ? "ok" : "bad"}>{r.correct ? "Correct" : "Recheck"}</StatusPill>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 text-ivory-dim">{BRIEFING_OUTRO}</p>
          </div>

          {/* Records and verdict */}
          <div>
            <div role="tablist" aria-label="Record drawers" className="flex gap-1 overflow-x-auto border-b hairline">
              {DRAWER_ORDER.map((d) => (
                <button
                  key={d}
                  id={`${tabsId}-${d}`}
                  type="button"
                  role="tab"
                  aria-selected={drawer === d}
                  aria-controls={`${tabsId}-panel`}
                  tabIndex={drawer === d ? 0 : -1}
                  onClick={() => setDrawer(d)}
                  onKeyDown={(e) => {
                    const i = DRAWER_ORDER.indexOf(d);
                    if (e.key === "ArrowRight") setDrawer(DRAWER_ORDER[(i + 1) % 3]!);
                    if (e.key === "ArrowLeft") setDrawer(DRAWER_ORDER[(i + 2) % 3]!);
                  }}
                  className={cn(
                    "-mb-px min-h-11 shrink-0 border-b-2 px-3 text-sm transition-colors",
                    drawer === d ? "border-accent text-ivory" : "border-transparent text-ivory-mute hover:text-ivory",
                  )}
                >
                  {DRAWERS[d].title}
                </button>
              ))}
            </div>
            <div id={`${tabsId}-panel`} role="tabpanel" aria-labelledby={`${tabsId}-${drawer}`} className="pt-4">
              <p className="font-mono text-xs text-ivory-mute">{DRAWERS[drawer].subtitle}</p>
              <dl className="mt-2 divide-y divide-line/60">
                {DRAWERS[drawer].rows.map((r) => (
                  <div key={r.label} className="flex justify-between gap-4 py-2 text-sm">
                    <dt className="text-ivory-dim">{r.label}</dt>
                    <dd className="text-right font-mono text-ivory">{r.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-10">
              <p className="eyebrow text-accent">Claim {CLAIMS.indexOf(activeClaim) + 1}</p>
              <p className="mt-2 font-display text-xl leading-snug text-ivory">{activeClaim.text}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={verdicts[active] === "supported" ? "primary" : "ghost"}
                  icon="check"
                  aria-pressed={verdicts[active] === "supported"}
                  onClick={() => setVerdict(active, "supported")}
                >
                  Records support it
                </Button>
                <Button
                  size="sm"
                  variant={verdicts[active] === "unsupported" ? "primary" : "ghost"}
                  icon="cross"
                  aria-pressed={verdicts[active] === "unsupported"}
                  onClick={() => setVerdict(active, "unsupported")}
                >
                  Not supported
                </Button>
              </div>
              {checked && (
                <p className="mt-3 text-sm text-ivory-mute">
                  {resultFor(active)?.correct ? activeClaim.explanation : "Look again — which drawer would settle this claim?"}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-4">
          <Button variant="primary" disabled={!judged.allAnswered} onClick={() => setChecked(true)}>
            Check my verdicts
          </Button>
          {!judged.allAnswered && <span className="text-sm text-ivory-mute">{judged.results.filter((r) => r.answered).length} of 6 judged</span>}
        </div>
        {checked && (
          <Feedback className="mt-6" tone={judged.allCorrect ? "ok" : "bad"} title={judged.allCorrect ? "Three of six claims were invented." : `${judged.correctCount} of 6 correct.`}>
            {judged.allCorrect
              ? "The ISO 14001 certificate, the 99.2% on-time record and Dr Helena Marsh all came from nowhere — written in exactly the same confident voice as the true facts."
              : "Select the claims marked “Recheck”, compare them with the records, and try again."}
          </Feedback>
        )}
      </ExhibitPart>

      <ExhibitPart
        number={2}
        title="Name the behaviour"
        intro="Four more replies from Atlas. Each shows a different, well-known limitation."
        ready={claimsDone}
      >
        <ol className="divide-y divide-line/60">
          {SPECIMENS.map((s, i) => {
            const r = spec.results.find((x) => x.id === s.id);
            return (
              <li key={s.id} className="grid gap-4 py-6 first:pt-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10">
                <div>
                  <p className="text-sm text-ivory-mute">
                    <span className="font-semibold text-ivory-dim">Maya:</span> {s.prompt}
                  </p>
                  <p className="mt-2 text-ivory">
                    <span className="font-semibold text-accent">Atlas:</span> {s.reply}
                  </p>
                </div>
                <div>
                  <ChoiceChips
                    legend={`Reply ${i + 1} shows…`}
                    value={answers[s.id] ?? null}
                    onChange={(v) => {
                      setAnswers((a) => ({ ...a, [s.id]: v }));
                      setSpecChecked(false);
                    }}
                    options={(Object.keys(BEHAVIOUR_LABELS) as Behaviour[]).map((b) => ({ value: b, label: BEHAVIOUR_LABELS[b].name }))}
                  />
                  {specChecked && r && (
                    <p className={cn("mt-3 text-sm", r.correct ? "text-ok" : "text-bad")}>
                      {r.correct ? `✓ ${BEHAVIOUR_LABELS[s.answer].hint}.` : "✗ Not quite — reread the reply."}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-6">
          <Button variant="primary" disabled={!spec.allAnswered} onClick={() => setSpecChecked(true)}>
            Check behaviours
          </Button>
        </div>
        {specChecked && (
          <Feedback className="mt-6" tone={spec.allCorrect ? "ok" : "bad"} title={spec.allCorrect ? "All four identified." : "Some labels don't fit yet."}>
            {spec.allCorrect
              ? "Agreeing too readily, padding, refusing a reasonable request and inventing a source are all common — and all easy to miss when the writing is polished."
              : "Each reply shows exactly one behaviour. Hints: who is being flattered? Which answer could be one line? Which request was perfectly reasonable? Which source can you check?"}
          </Feedback>
        )}
      </ExhibitPart>
    </div>
  );
}
