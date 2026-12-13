"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { SimLabel } from "@/components/ui/SimLabel";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import { ALL_LINES, COMPONENTS, EVIDENCE, judgeFindings, judgeMap, PROBLEM_COUNT, PURPOSES, type Component, type Tab } from "@/sim/g06/verification";
import type { ExhibitProps } from "../types";

const TABS = Object.keys(EVIDENCE) as Tab[];

export default function VerificationCenter({ onComplete }: ExhibitProps) {
  const [tab, setTab] = useState<Tab>("diff");
  const [flags, setFlags] = useState<string[]>([]);
  const [filed, setFiled] = useState<string[] | null>(null);
  const [map, setMap] = useState<Record<string, Component | "">>({});
  const [mapChecked, setMapChecked] = useState(false);
  const baseId = useId();

  const findings = filed ? judgeFindings(filed) : null;
  const evidenceOk = !!findings && findings.enough && findings.falseFlags === 0;
  const mapJudged = judgeMap(map);
  const mapOk = mapChecked && mapJudged.allCorrect;
  useCompletion(evidenceOk && mapOk, onComplete);

  function toggle(id: string) {
    setFlags((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
    setFiled(null);
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="space-y-3">
          <div className="flex items-center gap-3 rounded-[10px] border border-ok/50 bg-ink-950 px-4 py-3">
            <Icon name="check" className="text-ok" />
            <div>
              <p className="text-ivory">Overnight run: &ldquo;Invoice totals refactor complete. All tests pass.&rdquo;</p>
              <p className="text-xs text-ivory-mute">Dashboard status: green</p>
            </div>
          </div>
          <p className="text-ivory-dim">Supervision was low last night, so verification has to be high. Open each piece of evidence and flag what the green status hides.</p>
          <div className="flex flex-wrap gap-2"><SimLabel kind="fictional" compact /><SimLabel kind="course" compact /></div>
        </div>
        <Checklist
          items={[
            { label: "File at least three real findings, no false ones", done: evidenceOk },
            { label: "Map every component to its purpose", done: mapOk },
          ]}
        />
      </div>

      <section aria-labelledby={`${baseId}-ev`} className="space-y-4">
        <h3 id={`${baseId}-ev`} className="eyebrow">Part 1 · Evidence</h3>
        <div role="tablist" aria-label="Evidence" className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const n = flags.filter((f) => EVIDENCE[t].lines.some((l) => l.id === f)).length;
            return (
              <button key={t} type="button" role="tab" id={`${baseId}-tab-${t}`} aria-selected={tab === t} aria-controls={`${baseId}-panel`}
                onClick={() => setTab(t)}
                className={cn("min-h-11 rounded-full border px-4 text-sm transition-colors", tab === t ? "border-accent bg-accent-soft text-ivory" : "border-line text-ivory-dim hover:text-ivory")}>
                {EVIDENCE[t].title}{n > 0 && <span className="ml-2 font-mono text-accent">{n}</span>}
              </button>
            );
          })}
        </div>
        <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${tab}`} className="rounded-[14px] border hairline bg-ink-950 p-3 sm:p-4">
          <ul className="space-y-2">
            {EVIDENCE[tab].lines.map((l) => {
              const on = flags.includes(l.id);
              const verdict = filed?.includes(l.id) ? (l.problem ? "ok" : "bad") : undefined;
              return (
                <li key={l.id} className={cn("flex flex-wrap items-center justify-between gap-3 rounded-[8px] border px-3 py-2", on ? "border-accent" : "border-transparent")}>
                  <code className="min-w-0 flex-1 break-words font-mono text-sm text-ivory-dim">{l.text}</code>
                  <span className="flex items-center gap-2">
                    {verdict && <StatusPill tone={verdict}>{verdict === "ok" ? "Real problem" : "Not a problem"}</StatusPill>}
                    <Button size="sm" variant={on ? "primary" : "ghost"} icon="flag" aria-pressed={on} aria-label={`Flag: ${l.text}`} onClick={() => toggle(l.id)}>
                      {on ? "Flagged" : "Flag"}
                    </Button>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <Button variant="secondary" disabled={!flags.length} onClick={() => setFiled(flags)}>File findings ({flags.length})</Button>
        {findings && (
          <Feedback tone={evidenceOk ? "ok" : findings.falseFlags ? "bad" : "warn"}
            title={evidenceOk ? `${findings.correct} of ${PROBLEM_COUNT} problems found` : findings.falseFlags ? "Some findings aren't problems" : `${findings.correct} of ${PROBLEM_COUNT} found — keep looking`}>
            {evidenceOk
              ? ALL_LINES.filter((l) => l.problem && filed!.includes(l.id)).map((l) => l.finding).join(" ")
              : findings.falseFlags
                ? "A false finding wastes the team's morning. Unflag lines that are fine."
                : "The green status hides more. Check every tab."}
          </Feedback>
        )}
      </section>

      <section aria-labelledby={`${baseId}-map`} className="space-y-4">
        <h3 id={`${baseId}-map`} className="eyebrow">Part 2 · Which piece does what?</h3>
        <p className="text-sm text-ivory-dim">Mission Control runs on nine kinds of configuration. Each answers a different question.</p>
        <div className="grid gap-2 md:grid-cols-2">
          {PURPOSES.map((p) => {
            const id = `${baseId}-${p.component}`;
            const r = mapJudged.results.find((x) => x.component === p.component)!;
            return (
              <div key={p.purpose} className={cn("flex items-center justify-between gap-3 rounded-[10px] border px-3 py-2", mapChecked ? (r.correct ? "border-ok/60" : "border-bad/60") : "border-line")}>
                <label htmlFor={id} className="text-sm text-ivory">{p.purpose}</label>
                <select id={id} value={map[p.purpose] ?? ""} onChange={(e) => { setMap((m) => ({ ...m, [p.purpose]: e.target.value as Component | "" })); setMapChecked(false); }}
                  className="min-h-11 rounded-[8px] border border-line bg-ink-900 px-2 text-sm text-ivory">
                  <option value="">Choose…</option>
                  {(Object.keys(COMPONENTS) as Component[]).map((c) => <option key={c} value={c}>{COMPONENTS[c]}</option>)}
                </select>
              </div>
            );
          })}
        </div>
        <Button variant="secondary" disabled={!mapJudged.allAnswered} onClick={() => setMapChecked(true)}>Check the map</Button>
        {mapChecked && (
          <Feedback tone={mapJudged.allCorrect ? "ok" : "bad"} title={mapJudged.allCorrect ? "Nine pieces, nine jobs" : `${mapJudged.correctCount} of ${PURPOSES.length} correct`}>
            {mapJudged.allCorrect
              ? "Instructions guide, Skills teach, hooks enforce, modes authorise. Subagents take delegated work; schedules and worktrees decide when and where; the SDK embeds it; plugins share it."
              : "Each component answers exactly one question. Start with the ones you're sure of."}
          </Feedback>
        )}
      </section>
    </div>
  );
}
