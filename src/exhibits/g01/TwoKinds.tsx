"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ExhibitPart } from "@/components/ui/ExhibitPart";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback, type Tone } from "@/components/ui/Feedback";
import { SortBoard } from "@/components/ui/SortBoard";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  checkLength,
  countSentences,
  countWords,
  isTwoKindsComplete,
  judgeSort,
  outputFor,
  settingsKey,
  STEER_REQUEST,
  SYSTEMS,
  type Audience,
  type Length,
  type Settings,
  type ToneSetting,
} from "@/sim/g01/twoKinds";
import type { ExhibitProps } from "../types";

export default function TwoKinds({ onComplete }: ExhibitProps) {
  const [assignment, setAssignment] = useState<Record<string, string | undefined>>({});
  const [checked, setChecked] = useState(false);
  const [settings, setSettings] = useState<Settings>({ audience: "engineers", length: "paragraph", tone: "formal" });
  const [tried, setTried] = useState<string[]>([]);

  const sort = judgeSort(assignment);
  const sortDone = checked && sort.allCorrect;
  useCompletion(isTwoKindsComplete(sortDone, tried), onComplete);

  const verdicts: Record<string, Tone | undefined> = checked
    ? Object.fromEntries(sort.results.map((r) => [r.id, r.correct ? "ok" : "bad"]))
    : {};

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    const next = { ...settings, [key]: value };
    setSettings(next);
  }

  function generate() {
    const k = settingsKey(settings);
    setTried((t) => (t.includes(k) ? t : [...t, k]));
  }

  const generated = tried.includes(settingsKey(settings));
  const output = outputFor(settings);
  const check = checkLength(settings);

  return (
    <div>
      <Checklist
        items={[
          { label: "Sort all six systems correctly", done: sortDone },
          { label: `Try three instruction settings (${Math.min(tried.length, 3)}/3)`, done: tried.length >= 3 },
        ]}
      />
      <ExhibitPart number={1} title="Predicts, or creates?" intro="Nova already runs six AI systems. Sort each one by what it produces." className="mt-10">
        <SortBoard
          items={SYSTEMS.map((s) => ({ id: s.id, name: s.name, label: s.name, detail: s.detail }))}
          bins={[
            { id: "predictive", name: "Predictive AI", label: "Predictive AI", hint: "Classifies, scores, forecasts, recommends" },
            { id: "generative", name: "Generative AI", label: "Generative AI", hint: "Creates new text, images or code" },
          ]}
          assignment={assignment}
          onAssign={(item, bin) => {
            setAssignment((a) => ({ ...a, [item]: bin ?? undefined }));
            setChecked(false);
          }}
          verdicts={verdicts}
        />
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button variant="primary" disabled={!sort.allPlaced} onClick={() => setChecked(true)}>
            Check my sorting
          </Button>
          {!sort.allPlaced && <span className="text-sm text-ivory-mute">{sort.results.filter((r) => r.placed).length} of 6 placed</span>}
        </div>
        {checked && (
          <Feedback className="mt-6" tone={sort.allCorrect ? "ok" : "bad"} title={sort.allCorrect ? "Four predict, two create." : `${sort.correctCount} of 6 in the right place.`}>
            {sort.allCorrect ? (
              <ul className="mt-1 space-y-1">
                {SYSTEMS.map((s) => (
                  <li key={s.id}>
                    <strong className="text-ivory">{s.name}:</strong> {s.why}
                  </li>
                ))}
              </ul>
            ) : (
              "Ask of each: does it output a label, score or suggestion from existing options — or something new? Items marked ✗ need moving."
            )}
          </Feedback>
        )}
      </ExhibitPart>

      <ExhibitPart
        number={2}
        title="Steer the generator"
        intro="Generative AI follows instructions. Set the dials, generate, and check whether the result obeyed."
        ready={sortDone}
      >
        <div className="grid gap-10 lg:grid-cols-[19rem_minmax(0,1fr)]">
          <div className="space-y-6">
            <p className="font-mono text-xs text-ivory-mute">Request: “{STEER_REQUEST}”</p>
            <ChoiceChips<Audience>
              legend="Audience"
              value={settings.audience}
              onChange={(v) => update("audience", v)}
              options={[
                { value: "engineers", label: "Engineers" },
                { value: "customers", label: "Customers" },
              ]}
            />
            <ChoiceChips<Length>
              legend="Length"
              value={settings.length}
              onChange={(v) => update("length", v)}
              options={[
                { value: "one-sentence", label: "One sentence" },
                { value: "paragraph", label: "Short paragraph" },
              ]}
            />
            <ChoiceChips<ToneSetting>
              legend="Tone"
              value={settings.tone}
              onChange={(v) => update("tone", v)}
              options={[
                { value: "formal", label: "Formal" },
                { value: "friendly", label: "Friendly" },
              ]}
            />
            <Button variant="primary" className="w-full" icon="spark" onClick={generate}>
              Generate
            </Button>
            <p className="text-xs text-ivory-mute">Settings tried: {tried.length} of 8</p>
          </div>

          <div className="flex flex-col rounded-[6px] bg-ivory/[0.045] p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] sm:p-8">
            <p className="eyebrow">Atlas&rsquo;s draft</p>
            {generated ? (
              <div className="animate-rise" key={settingsKey(settings)} aria-live="polite">
                <p className={cn("mt-3 text-lg leading-relaxed text-ivory", settings.tone === "formal" ? "font-display" : "")}>{output}</p>
                <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-ivory-mute">
                  <div><dt className="inline">Words: </dt><dd className="inline text-ivory">{countWords(output)}</dd></div>
                  <div><dt className="inline">Sentences: </dt><dd className="inline text-ivory">{countSentences(output)}</dd></div>
                </dl>
                <Feedback className="mt-4" tone={check.met ? "ok" : "warn"} title={check.met ? "Instruction followed" : "Instruction missed"}>
                  {check.message}
                </Feedback>
              </div>
            ) : (
              <p className="mt-3 text-ivory-mute">Choose settings and press Generate. Try combinations — one of them has a surprise.</p>
            )}
          </div>
        </div>
      </ExhibitPart>
    </div>
  );
}
