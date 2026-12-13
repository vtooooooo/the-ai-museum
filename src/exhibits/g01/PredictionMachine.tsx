"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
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
    <div className="space-y-10">
      {/* Part 1 — the sentence */}
      <section aria-labelledby="pm-part1" className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 id="pm-part1" className="font-display text-2xl text-ivory">
              Part 1 · Finish Maya&rsquo;s sentence
            </h3>
            <SimLabel kind="illustrative" compact />
          </div>

          {/* Sentence rail */}
          <p
            aria-live="polite"
            aria-label={`Sentence so far: ${sentenceOf(path)}`}
            className="mt-5 min-h-[5.5rem] rounded-[12px] border hairline bg-ink-950 px-5 py-5 font-display text-[clamp(1.4rem,3vw,2.2rem)] leading-snug text-ivory-dim"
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

          {/* Candidate tokens as an instrument of probability bars */}
          {options ? (
            <div className="mt-6">
              <p className="eyebrow mb-3">Possible next words · step {path.length + 1}</p>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Choose the next word">
                {options.map((o) => (
                  <li key={o.token}>
                    <button
                      type="button"
                      onClick={() => choose(o.token)}
                      className="group flex h-44 w-full flex-col justify-end rounded-[12px] border border-line bg-ink-850 p-3 text-left transition-colors hover:border-accent focus-visible:border-accent"
                      aria-label={`${o.token} — illustrative probability ${pct(o.p)}`}
                    >
                      <span className="relative mb-3 block flex-1 overflow-hidden rounded-md bg-ink-800">
                        <span
                          className="absolute inset-x-0 bottom-0 rounded-md bg-accent/80 transition-[height] duration-500 group-hover:bg-accent"
                          style={{ height: `${Math.max(4, o.p * 100)}%` }}
                        />
                      </span>
                      <span className="font-mono text-xs text-ivory-mute">{pct(o.p)}</span>
                      <span className="mt-0.5 block font-medium text-ivory">{o.token}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" icon="spark" onClick={pickLikeliest}>
                  Let Atlas pick the most likely word
                </Button>
                {path.length > 0 && (
                  <Button size="sm" variant="ghost" icon="arrow-left" onClick={() => setPath((p) => p.slice(0, -1))}>
                    Step back
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <Feedback tone={ending?.note ? "warn" : "info"} title="Sentence complete">
                {ending?.note ?? "A fluent sentence, assembled one likely word at a time."} This exact path had an illustrative
                likelihood of <strong className="font-mono text-ivory">{(pathProbability(path) * 100).toFixed(1)}%</strong>.
                {distinct < 2 && " Rewind and choose differently to see how one early choice changes everything."}
              </Feedback>
              <div className="flex flex-wrap gap-2">
                <Button variant="primary" icon="reset" onClick={() => setPath([])}>
                  Build another sentence
                </Button>
                <Button variant="ghost" icon="arrow-left" onClick={() => setPath((p) => p.slice(0, -1))}>
                  Change the last word
                </Button>
              </div>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <Checklist
            items={[
              { label: "Build one complete sentence", done: distinct >= 1 },
              { label: "Build a second, different sentence", done: distinct >= 2 },
              { label: "Compare both training stages (Part 2)", done: stagesViewed.length === 2 },
            ]}
          />
          {sentences.length > 0 && (
            <div className="rounded-[10px] border hairline p-4">
              <p className="eyebrow mb-2">Sentences you built</p>
              <ol className="space-y-2 text-sm text-ivory-dim">
                {sentences.map((s, i) => (
                  <li key={s} className="flex gap-2">
                    <span className="font-mono text-accent">{i + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </aside>
      </section>

      {/* Part 2 — training stages */}
      <section aria-labelledby="pm-part2" className="border-t hairline pt-8">
        <h3 id="pm-part2" className="font-display text-2xl text-ivory">
          Part 2 · Where do the likelihoods come from?
        </h3>
        <p className="mt-2 max-w-2xl text-ivory-dim">
          Ask the same question to Atlas at two stages of its (fictional) training. Switch between them.
        </p>
        <div className="mt-5 grid gap-5 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <div role="group" aria-label="Training stage" className="flex gap-2 lg:flex-col">
            {(Object.keys(TRAINING_OUTPUTS) as TrainingStage[]).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={stage === s}
                onClick={() => viewStage(s)}
                className={cn(
                  "flex-1 rounded-[10px] border px-4 py-3 text-left text-sm transition-colors",
                  stage === s ? "border-accent bg-accent-soft text-ivory" : "border-line bg-ink-850 text-ivory-dim hover:border-ivory-mute",
                )}
              >
                <span className="block font-medium">{TRAINING_OUTPUTS[s].label}</span>
                {stagesViewed.includes(s) && <span className="mt-1 block text-xs text-ivory-mute">Viewed</span>}
              </button>
            ))}
          </div>
          <div className="rounded-[12px] border hairline bg-ink-950 p-5">
            <p className="font-mono text-xs text-ivory-mute">Prompt</p>
            <p className="mt-1 text-ivory">{TRAINING_PROMPT}</p>
            <p className="mt-4 font-mono text-xs text-ivory-mute">Atlas continues…</p>
            {stage ? (
              <div aria-live="polite" key={stage} className="animate-rise">
                <p className={cn("mt-1", stage === "pretrained" ? "font-mono text-sm text-ivory-dim" : "text-ivory")}>
                  {TRAINING_OUTPUTS[stage].text}
                </p>
                <p className="mt-4 border-t hairline pt-3 text-sm text-ivory-mute">{TRAINING_OUTPUTS[stage].explanation}</p>
              </div>
            ) : (
              <p className="mt-1 text-sm text-ivory-mute">Choose a training stage to see the response.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
