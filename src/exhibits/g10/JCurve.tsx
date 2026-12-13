"use client";

import { useState } from "react";
import { Button, Checklist, Feedback, SimLabel, Slider } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import { BASELINE, curve, MONTHS, summarise, supportIndex, type Levers, type Outcome } from "@/sim/g10/jcurve";
import type { ExhibitProps } from "../types";

const W = 640;
const H = 300;
const PAD = { l: 44, r: 16, t: 16, b: 34 };
const Y_MIN = 60;
const Y_MAX = 150;
const x = (m: number) => PAD.l + (m / MONTHS) * (W - PAD.l - PAD.r);
const y = (v: number) => PAD.t + (1 - (Math.max(Y_MIN, Math.min(Y_MAX, v)) - Y_MIN) / (Y_MAX - Y_MIN)) * (H - PAD.t - PAD.b);
const path = (l: Levers) =>
  curve(l)
    .map((p, i) => `${i ? "L" : "M"}${x(p.month).toFixed(1)},${y(p.value).toFixed(1)}`)
    .join(" ");

const LEVERS: Array<{ key: keyof Levers; label: string; hint: string }> = [
  { key: "training", label: "Training & skill-building", hint: "Structured learning, not just licences" },
  { key: "leadership", label: "Leadership support", hint: "Leaders use it visibly and protect learning time" },
  { key: "safety", label: "Psychological safety & experimentation", hint: "Room to try, fail and share" },
  { key: "enablement", label: "Ongoing enablement", hint: "Champions, office hours, help when stuck" },
];

interface Pinned {
  levers: Levers;
  outcome: Outcome;
}

export default function JCurve({ onComplete }: ExhibitProps) {
  const [levers, setLevers] = useState<Levers>({ training: 50, leadership: 50, safety: 50, enablement: 50 });
  const [pinned, setPinned] = useState<Pinned[]>([]);

  const sum = summarise(levers);
  const observed = new Set(pinned.map((p) => p.outcome));
  useCompletion(observed.has("recovers") && observed.has("plateau-below"), onComplete);

  function record() {
    setPinned((p) => [...p.slice(-3), { levers, outcome: sum.outcome }]);
  }

  const support = Math.round(supportIndex(levers) * 100);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <p className="max-w-2xl text-ivory-dim">
          Nova has rolled AI out to 400 people. Productivity will dip while people learn new ways of working. What happens next depends on the support around them.
        </p>
        <Checklist
          className="min-w-[16rem]"
          items={[
            { label: "Record a curve that recovers above baseline", done: observed.has("recovers") },
            { label: "Record a curve that never recovers", done: observed.has("plateau-below") },
          ]}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="space-y-5 rounded-[14px] border hairline bg-ink-950 p-5">
          {LEVERS.map((l) => (
            <Slider
              key={l.key}
              label={l.label}
              hint={l.hint}
              value={levers[l.key]}
              min={0}
              max={100}
              step={5}
              onChange={(v) => setLevers((s) => ({ ...s, [l.key]: v }))}
              format={(v) => `${v}%`}
            />
          ))}
          <p className="font-mono text-xs text-ivory-mute">Support index: {support}%</p>
          <Button variant="primary" icon="flag" className="w-full" onClick={record}>
            Record this curve
          </Button>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="eyebrow">Productivity vs pre-AI baseline · 18 months</p>
            <SimLabel kind="illustrative" compact />
          </div>
          <figure className="rounded-[14px] border hairline bg-ink-950 p-3">
            <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Productivity curve: dips to ${Math.round(sum.trough)} around month ${sum.troughMonth.toFixed(1)}, ends at ${Math.round(sum.final)} after 18 months. Baseline is 100.`}>
              <defs>
                <linearGradient id="jc-dawn" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0" stopColor="var(--accent)" stopOpacity="0" />
                  <stop offset="1" stopColor="var(--accent)" stopOpacity="0.12" />
                </linearGradient>
              </defs>
              <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={y(BASELINE) - PAD.t} fill="url(#jc-dawn)" />
              {[60, 80, 100, 120, 140].map((v) => (
                <g key={v}>
                  <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="var(--color-line)" strokeDasharray={v === BASELINE ? "0" : "2 4"} strokeOpacity={v === BASELINE ? 1 : 0.6} />
                  <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--color-ivory-mute)">
                    {v}
                  </text>
                </g>
              ))}
              {[0, 3, 6, 9, 12, 15, 18].map((m) => (
                <text key={m} x={x(m)} y={H - 12} textAnchor="middle" fontSize="11" fill="var(--color-ivory-mute)">
                  {m === 0 ? "Launch" : `M${m}`}
                </text>
              ))}
              <text x={W - PAD.r} y={y(BASELINE) - 6} textAnchor="end" fontSize="11" fill="var(--color-ivory-dim)">
                Baseline
              </text>
              {pinned.map((p, i) => (
                <path key={i} d={path(p.levers)} fill="none" stroke={p.outcome === "recovers" ? "var(--color-ok)" : "var(--color-bad)"} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 4" />
              ))}
              <path d={path(levers)} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
              <circle cx={x(sum.troughMonth)} cy={y(sum.trough)} r="4" fill="var(--accent)" />
              {sum.breakEvenMonth !== null && <circle cx={x(sum.breakEvenMonth)} cy={y(BASELINE)} r="4" fill="var(--color-ok)" />}
            </svg>
            <figcaption className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
              <span className="text-ivory-dim">
                Trough: <span className="font-mono text-ivory">{Math.round(sum.trough)}</span> at month {sum.troughMonth.toFixed(1)}
              </span>
              <span className="text-ivory-dim">
                Back to baseline: <span className="font-mono text-ivory">{sum.breakEvenMonth !== null ? `month ${sum.breakEvenMonth}` : "never"}</span>
              </span>
              <span className="text-ivory-dim">
                Month 18: <span className={cn("font-mono", sum.outcome === "recovers" ? "text-ok" : "text-bad")}>{Math.round(sum.final)}</span>
              </span>
            </figcaption>
          </figure>
          {pinned.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2 text-xs" aria-label="Recorded curves">
              {pinned.map((p, i) => (
                <li key={i} className={cn("rounded-full border px-3 py-1", p.outcome === "recovers" ? "border-ok/50 text-ok" : "border-bad/50 text-bad")}>
                  Curve {i + 1}: {p.outcome === "recovers" ? "recovers" : "stuck below baseline"}
                </li>
              ))}
            </ul>
          )}
          <Feedback className="mt-4" tone={sum.outcome === "recovers" ? "ok" : "bad"} title={sum.outcome === "recovers" ? "The J-curve" : "The dip becomes the destination"}>
            {sum.outcome === "recovers"
              ? "The dip is real and expected — people are learning and redesigning work. With support, productivity climbs past where it started."
              : "With too little training, leadership and room to experiment, people never get past the awkward phase. Licences alone don't pay back."}
          </Feedback>
        </div>
      </div>
    </div>
  );
}
