"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ExhibitPart } from "@/components/ui/ExhibitPart";
import { Feedback } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  isComplete,
  isPredictionComplete,
  nodeAt,
  optionsAt,
  pathProbability,
  PROMPT,
  sentenceOf,
  TRAINING_OUTPUTS,
  TRAINING_PROMPT,
  type TrainingStage,
} from "@/sim/g01/prediction";
import type { ExhibitProps } from "../types";

const pct = (p: number) => `${Math.round(p * 100)}%`;

export default function PredictionMachine({ onComplete }: ExhibitProps) {
  const [path, setPath] = useState<string[]>([]);
  const [sentences, setSentences] = useState<string[]>([]);
  const [stage, setStage] = useState<TrainingStage | null>(null);
  const [stagesViewed, setStagesViewed] = useState<TrainingStage[]>([]);

  const options = optionsAt(path);
  const complete = isComplete(path);
  const ending = complete ? nodeAt(path) : null;
  const distinct = new Set(sentences).size;

  useCompletion(isPredictionComplete({ sentences, stagesViewed }), onComplete);

  function choose(token: string) {
    const next = [...path, token];
    setPath(next);
    if (isComplete(next)) {
      const s = sentenceOf(next);
      setSentences((prev) => (prev.includes(s) ? prev : [...prev, s]));
    }
  }

  /** Greedy decoding: always take the single most likely option. */
  function pickLikeliest() {
    if (!options) return;
    const best = options.reduce((a, b) => (b.p > a.p ? b : a));
    choose(best.token);
  }

  function viewStage(s: TrainingStage) {
    setStage(s);
    setStagesViewed((prev) => (prev.includes(s) ? prev : [...prev, s]));
  }

  return (
    <div>
      <Checklist
        items={[
          { label: "Build one complete sentence", done: distinct >= 1 },
          { label: "Build a second, different sentence", done: distinct >= 2 },
          { label: "Compare both training stages", done: stagesViewed.length === 2 },
        ]}
      />

      <ExhibitPart number={1} title="Finish Maya’s sentence" className="mt-10">
        {/* Sentence rail */}
        <p
          aria-live="polite"
          aria-label={`Sentence so far: ${sentenceOf(path)}`}
          className="min-h-[4.5rem] border-b hairline pb-5 font-display text-[clamp(1.6rem,3.4vw,2.6rem)] leading-snug text-ivory-dim"
        >
          <span>{PROMPT}</span>
          <AnimatePresence initial={false}>
            {path.map((t, i) => (
              <motion.span
                key={`${i}-${t}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="text-accent"
              >
                {" "}
                {t}
              </motion.span>
            ))}
          </AnimatePresence>
          {!complete && <span aria-hidden="true" className="ml-1 inline-block h-[0.9em] w-[2px] translate-y-[0.12em] animate-pulse bg-accent" />}
        </p>

        {/* Candidate tokens: an instrument of probability columns */}
        {options ? (
          <div className="mt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="eyebrow">Possible next words · step {path.length + 1}</p>
              <SimLabel kind="illustrative" compact />
            </div>
            <ul className="grid grid-cols-4 gap-3 sm:gap-6" aria-label="Choose the next word">
              {options.map((o) => (
                <li key={o.token}>
                  <button
                    type="button"
                    onClick={() => choose(o.token)}
                    className="group flex h-48 w-full flex-col justify-end rounded-[10px] p-1 text-left"
                    aria-label={`${o.token} — illustrative probability ${pct(o.p)}`}
                  >
                    <span className="relative mb-3 block flex-1 overflow-hidden rounded-[6px] bg-ivory/[0.04]">
                      <span
                        className="absolute inset-x-0 bottom-0 rounded-[6px] bg-accent/70 transition-[height,background-color] duration-500 group-hover:bg-accent"
                        style={{ height: `${Math.max(3, o.p * 100)}%` }}
                      />
                    </span>
                    <span className="font-mono text-xs text-ivory-mute">{pct(o.p)}</span>
                    <span className="mt-0.5 block text-lg text-ivory group-hover:text-accent">{o.token}</span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="sm" variant="secondary" icon="spark" onClick={pickLikeliest}>
                Let Atlas pick the most likely word
              </Button>
              {path.length > 0 && (
                <Button size="sm" variant="quiet" icon="arrow-left" onClick={() => setPath((p) => p.slice(0, -1))}>
                  Step back
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            <Feedback tone={ending?.note ? "warn" : "info"} title="Sentence complete">
              {ending?.note ?? "A fluent sentence, assembled one likely word at a time."} This exact path had an illustrative
              likelihood of <strong className="font-mono text-ivory">{(pathProbability(path) * 100).toFixed(1)}%</strong>.
              {distinct < 2 && " Rewind and choose differently to see how one early choice changes everything."}
            </Feedback>
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" icon="reset" onClick={() => setPath([])}>
                Build another sentence
              </Button>
              <Button variant="quiet" icon="arrow-left" onClick={() => setPath((p) => p.slice(0, -1))}>
                Change the last word
              </Button>
            </div>
          </div>
        )}

        {sentences.length > 0 && (
          <div className="mt-10">
            <p className="eyebrow mb-3">Sentences you built</p>
            <ol className="space-y-2 text-ivory-dim">
              {sentences.map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="font-mono text-sm text-accent">{i + 1}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </ExhibitPart>

      <ExhibitPart
        number={2}
        title="Where do the likelihoods come from?"
        intro="Ask Atlas the same question at two stages of its (fictional) training, and switch between them."
        ready={sentences.length > 0}
      >
        <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <div role="group" aria-label="Training stage" className="flex flex-wrap gap-2 lg:flex-col">
            {(Object.keys(TRAINING_OUTPUTS) as TrainingStage[]).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={stage === s}
                onClick={() => viewStage(s)}
                className={cn(
                  "min-h-11 rounded-full border px-4 py-2 text-left text-sm transition-colors",
                  stage === s ? "border-accent bg-accent-soft text-ivory" : "border-line/70 text-ivory-dim hover:border-ivory-mute hover:text-ivory",
                )}
              >
                {TRAINING_OUTPUTS[s].label}
                {stagesViewed.includes(s) && stage !== s && <span className="ml-2 text-xs text-ivory-mute">· viewed</span>}
              </button>
            ))}
          </div>
          <div>
            <p className="text-sm text-ivory-mute">
              Prompt · <span className="text-ivory">{TRAINING_PROMPT}</span>
            </p>
            {stage ? (
              <div aria-live="polite" key={stage} className="mt-5 animate-rise border-l-2 border-accent/60 pl-5">
                <p className="font-mono text-xs text-ivory-mute">Atlas continues…</p>
                <p className={cn("mt-2", stage === "pretrained" ? "font-mono text-sm text-ivory-dim" : "text-lg text-ivory")}>
                  {TRAINING_OUTPUTS[stage].text}
                </p>
                <p className="mt-4 text-sm text-ivory-mute">{TRAINING_OUTPUTS[stage].explanation}</p>
              </div>
            ) : (
              <p className="mt-5 text-sm text-ivory-mute">Choose a training stage to see how Atlas continues.</p>
            )}
          </div>
        </div>
      </ExhibitPart>
    </div>
  );
}
