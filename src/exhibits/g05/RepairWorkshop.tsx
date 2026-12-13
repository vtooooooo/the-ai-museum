"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { CharacterGlyph } from "@/components/museum/CharacterGlyph";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import { HUNKS, judgeFlags, judgeSituations, REVIEW_FINDINGS, rewind, SITUATIONS, TOOLS, type Tool } from "@/sim/g05/repair";
import type { ExhibitProps } from "../types";

export default function RepairWorkshop({ onComplete }: ExhibitProps) {
  const [showDiff, setShowDiff] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [flagged, setFlagged] = useState<string[]>([]);
  const [rewound, setRewound] = useState(false);
  const [rewindMsg, setRewindMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [answers, setAnswers] = useState<Record<string, Tool | undefined>>({});
  const [checked, setChecked] = useState(false);

  const flags = judgeFlags(flagged);
  const match = judgeSituations(answers);
  const matchDone = checked && match.allCorrect;
  useCompletion(flags.allFound && rewound && matchDone, onComplete);

  function toggleFlag(id: string) {
    setFlagged((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  }

  return (
    <div className="space-y-10">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="flex items-start gap-4 rounded-[14px] border border-ok/40 bg-ink-950 p-5">
          <CharacterGlyph id="atlas" size={44} atlasLevel={5} />
          <div>
            <p className="text-sm font-semibold text-ivory">Atlas</p>
            <p className="mt-1 text-lg text-ivory">“Done! Invoice export added. All tests pass. ✅”</p>
            <p className="mt-2 text-sm text-ivory-mute">Before you believe it, look at what actually changed.</p>
          </div>
        </div>
        <Checklist
          items={[
            { label: "Find both unwanted changes", done: flags.allFound },
            { label: "Rewind the dangerous change", done: rewound },
            { label: "Match each tool to its job", done: matchDone },
          ]}
        />
      </div>

      <section aria-labelledby="rw-tools">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="rw-tools" className="font-display text-2xl text-ivory">The inspection bench</h3>
          <SimLabel kind="course" compact />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant={showDiff ? "secondary" : "primary"} onClick={() => setShowDiff(true)} aria-pressed={showDiff}><span className="font-mono">/diff</span> · inspect the changes</Button>
          <Button variant="ghost" onClick={() => setShowReview(true)} aria-pressed={showReview}><span className="font-mono">/code-review</span> · ask an independent reviewer</Button>
        </div>

        {showReview && (
          <div className="mt-4 rounded-[12px] border border-info/40 bg-ink-950 p-4" aria-live="polite">
            <p className="eyebrow">Independent review · a subagent with a fresh context</p>
            <ul className="mt-2 space-y-1 text-sm text-ivory-dim">
              {REVIEW_FINDINGS.map((f) => <li key={f} className="font-mono">— {f}</li>)}
            </ul>
            <p className="mt-2 text-xs text-ivory-mute">The reviewer helps. You still decide — confirm its findings in the diff.</p>
          </div>
        )}

        {showDiff && (
          <div className="mt-4 space-y-3">
            {HUNKS.map((h) => {
              const on = flagged.includes(h.id);
              return (
                <div key={h.id} className={cn("overflow-hidden rounded-[10px] border", on ? (h.problem ? "border-bad/70" : "border-warn/70") : "hairline")}>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b hairline bg-ink-900 px-3 py-2">
                    <span className="font-mono text-sm text-ivory">{h.file}{rewound && h.id === "config" && <span className="ml-2 text-ok">(rewound)</span>}</span>
                    <div className="flex gap-2">
                      <Button size="sm" variant="ghost" icon="flag" aria-pressed={on} aria-label={`${on ? "Unflag" : "Flag"} change to ${h.file}`} onClick={() => toggleFlag(h.id)}>
                        {on ? "Flagged" : "Flag"}
                      </Button>
                      <Button size="sm" variant="ghost" icon="reset" aria-label={`Rewind change to ${h.file}`} disabled={rewound && h.id === "config"}
                        onClick={() => { const r = rewind(h.id); setRewindMsg(r); if (r.ok) setRewound(true); }}>
                        <span className="font-mono">/rewind</span>
                      </Button>
                    </div>
                  </div>
                  <pre className="overflow-x-auto bg-ink-950 px-3 py-2 font-mono text-[0.8rem] leading-relaxed">
                    {h.lines.map((l, i) => (
                      <div key={i} className={cn(l.kind === "add" && "text-ok", l.kind === "del" && "text-bad", l.kind === "ctx" && "text-ivory-mute", rewound && h.id === "config" && "line-through opacity-60")}>
                        {l.kind === "add" ? "+ " : l.kind === "del" ? "- " : "  "}{l.text}
                      </div>
                    ))}
                  </pre>
                  {on && <p className={cn("border-t hairline px-3 py-2 text-sm", h.problem ? "text-ivory-dim" : "text-warn")}>{h.problem ? h.explanation : "This is the feature you asked for — it's fine. Unflag it."}</p>}
                </div>
              );
            })}
            <Feedback tone={flags.allFound ? "ok" : flags.falseFlags.length ? "warn" : "info"} title={`${flags.found} of ${flags.total} problems flagged`}>
              {flags.allFound ? "Both hidden problems found. “Done” was true for the feature — and silent about everything else." : "Read every file, not only the one you expected Atlas to change."}
            </Feedback>
            {rewindMsg && <Feedback tone={rewindMsg.ok ? "ok" : "bad"} title={rewindMsg.ok ? "Change rewound" : "Wrong change"}>{rewindMsg.message}{rewindMsg.ok && " The skipped test still needs Atlas to fix the totals — ask it to, then re-run."}</Feedback>}
          </div>
        )}
      </section>

      <section aria-labelledby="rw-match" className="border-t hairline pt-8">
        <h3 id="rw-match" className="font-display text-2xl text-ivory">Which tool for which job?</h3>
        <p className="mt-1 text-ivory-dim">Four helpers Alex can add to the workshop. Match each situation to the right one.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {SITUATIONS.map((s, i) => {
            const r = match.results.find((x) => x.id === s.id);
            return (
              <div key={s.id} className="rounded-[12px] border hairline bg-ink-950 p-4">
                <p className="text-sm text-ivory">{s.text}</p>
                <ChoiceChips<Tool>
                  className="mt-3"
                  legend={`Situation ${i + 1}`}
                  value={answers[s.id] ?? null}
                  onChange={(v) => { setAnswers((a) => ({ ...a, [s.id]: v })); setChecked(false); }}
                  options={(Object.keys(TOOLS) as Tool[]).map((t) => ({ value: t, label: TOOLS[t] }))}
                />
                {checked && r && <p className={cn("mt-2 text-sm", r.correct ? "text-ok" : "text-bad")}>{r.correct ? `✓ ${s.why}` : "✗ Think about what this needs: isolation, know-how, a connection, or a guarantee?"}</p>}
              </div>
            );
          })}
        </div>
        <Button className="mt-4" variant="primary" disabled={!match.allAnswered} onClick={() => setChecked(true)}>Check matches</Button>
        {checked && (
          <Feedback className="mt-4" tone={match.allCorrect ? "ok" : "bad"} title={match.allCorrect ? "All four matched" : "Some matches are off"}>
            {match.allCorrect ? "Subagents for independent work, Skills for reusable know-how, MCP for connections, hooks for rules that must always hold." : "Each situation has exactly one best fit."}
          </Feedback>
        )}
      </section>
    </div>
  );
}
