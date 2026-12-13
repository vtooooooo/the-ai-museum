"use client";

import { useState } from "react";
import { Button, Checklist, Feedback, Icon, Meter, SimLabel } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import { ending, ENDINGS, play, ROUNDS, START, type Metric } from "@/sim/g10/transformation";
import type { ExhibitProps } from "../types";

const METRICS: Array<{ key: Metric; label: string; inverse?: boolean }> = [
  { key: "value", label: "Business value" },
  { key: "trust", label: "Trust" },
  { key: "adoption", label: "Adoption" },
  { key: "risk", label: "Risk", inverse: true },
];

function delta(n: number | undefined, inverse?: boolean) {
  if (!n) return null;
  const good = inverse ? n < 0 : n > 0;
  return (
    <span className={cn("font-mono", good ? "text-ok" : "text-bad")}>
      {n > 0 ? "+" : ""}
      {n}
    </span>
  );
}

export default function TransformationChallenge({ onComplete }: ExhibitProps) {
  const [choices, setChoices] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [everFinished, setEverFinished] = useState(false);
  const [plays, setPlays] = useState(1);

  const dash = play(choices);
  const roundIndex = revealed ? choices.length - 1 : choices.length;
  const round = ROUNDS[roundIndex];
  const finished = choices.length === ROUNDS.length && !revealed;
  const lastOpt = revealed ? ROUNDS[choices.length - 1]?.options.find((o) => o.id === choices[choices.length - 1]) : undefined;
  useCompletion(everFinished, onComplete);

  function choose(id: string) {
    const next = [...choices, id];
    setChoices(next);
    setRevealed(true);
    if (next.length === ROUNDS.length) setEverFinished(true);
  }

  function nextRound() {
    setRevealed(false);
  }

  function replay() {
    setChoices([]);
    setRevealed(false);
    setPlays((p) => p + 1);
  }

  const end = ENDINGS[ending(dash)];
  const endKind = ending(dash);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="max-w-2xl text-ivory-dim">
          Everything you&rsquo;ve learned, in five decisions. Sarah has asked you to lead Nova from one promising pilot to AI as part of how the company works.
        </p>
        <Checklist className="min-w-[16rem]" items={[{ label: `Complete all five rounds (${Math.min(choices.length, 5)}/5)`, done: everFinished }]} />
      </div>

      <section aria-label="Nova dashboard" className="rounded-[14px] border border-accent/40 bg-ink-950 p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <p className="eyebrow">Nova dashboard{plays > 1 ? ` · attempt ${plays}` : ""}</p>
          <SimLabel kind="fictional" compact />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {METRICS.map((m) => (
            <div key={m.key}>
              <Meter
                label={m.label}
                value={dash[m.key]}
                max={100}
                valueText={`${dash[m.key]}`}
                tone={m.inverse ? (dash[m.key] > 50 ? "bad" : dash[m.key] > 30 ? "warn" : "ok") : dash[m.key] >= 70 ? "ok" : "accent"}
              />
              <p className="mt-1 text-xs text-ivory-mute">
                Start {START[m.key]} {lastOpt && <>· last {delta(lastOpt.effect[m.key], m.inverse) ?? <span className="font-mono">±0</span>}</>}
              </p>
            </div>
          ))}
        </div>
        <ol className="mt-4 flex gap-1.5" aria-label="Rounds">
          {ROUNDS.map((r, i) => (
            <li key={r.id} className={cn("h-1.5 flex-1 rounded-full", i < choices.length ? "bg-accent" : "bg-ink-800")}>
              <span className="sr-only">
                Round {i + 1} {i < choices.length ? "done" : "to come"}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {finished ? (
        <section aria-labelledby="tc-ending" className="animate-rise rounded-[14px] border border-accent bg-accent-soft p-6">
          <p className="eyebrow">Ending · {endKind === "transformed" ? "Transformation" : endKind === "promising" ? "Partial success" : "Stalled"}</p>
          <h3 id="tc-ending" className="mt-1 font-display text-3xl text-ivory">{end.title}</h3>
          <p className="mt-3 max-w-3xl text-ivory-dim">{end.story}</p>
          <ul className="mt-5 space-y-1.5 text-sm">
            {ROUNDS.map((r, i) => {
              const o = r.options.find((x) => x.id === choices[i]);
              const best = r.options[0]?.id === choices[i];
              return (
                <li key={r.id} className="flex gap-2">
                  <Icon name={best ? "check" : "alert"} className={cn("mt-0.5 shrink-0", best ? "text-ok" : "text-warn")} />
                  <span>
                    <span className="text-ivory">{r.title}:</span> <span className="text-ivory-dim">{o?.label}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <Button className="mt-6" variant="primary" icon="reset" onClick={replay}>
            Play again
          </Button>
        </section>
      ) : round ? (
        <section aria-labelledby="tc-round" className="rounded-[14px] border hairline p-5">
          <p className="eyebrow">
            Round {roundIndex + 1} of 5 · {round.gallery}
          </p>
          <h3 id="tc-round" className="mt-1 font-display text-2xl text-ivory">{round.title}</h3>
          <p className="mt-1 text-ivory-dim">{round.prompt}</p>
          {revealed && lastOpt ? (
            <div className="mt-5 space-y-4" aria-live="polite">
              <p className="rounded-[10px] border border-accent/50 bg-ink-950 p-4 text-ivory">
                <span className="text-ivory-mute">You chose: </span>
                {lastOpt.label}
              </p>
              <Feedback tone={round.options[0]?.id === lastOpt.id ? "ok" : "warn"} title="What happened">
                {lastOpt.consequence}
                <span className="mt-2 block text-ivory-mute">Lesson: {round.lesson}</span>
              </Feedback>
              <Button variant="primary" iconRight="arrow-right" onClick={nextRound}>
                {choices.length === ROUNDS.length ? "See the ending" : "Next round"}
              </Button>
            </div>
          ) : (
            <div className="mt-5 grid gap-3">
              {[...round.options.slice((roundIndex + 1) % 3), ...round.options.slice(0, (roundIndex + 1) % 3)].map((o, i) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => choose(o.id)}
                  className="flex min-h-14 items-start gap-3 rounded-[10px] border border-line bg-ink-850 px-4 py-3 text-left text-ivory transition-colors hover:border-accent hover:bg-accent-soft"
                >
                  <span aria-hidden className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-accent font-mono text-xs text-accent">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{o.label}</span>
                </button>
              ))}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
