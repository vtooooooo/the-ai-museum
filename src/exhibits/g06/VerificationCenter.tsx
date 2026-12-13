"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ExhibitPart } from "@/components/ui/ExhibitPart";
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
    <div>
      <Checklist
        items={[
          { label: "File at least three real findings, no false ones", done: evidenceOk },
          { label: "Map every component to its purpose", done: mapOk },
        ]}
      />

      <ExhibitPart
        number={1}
        title="What does green hide?"
        intro="Supervision was low last night, so verification has to be high. Open each piece of evidence and flag what the status hides."
        className="mt-10"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-center gap-3 font-display text-xl text-ivory">
            <Icon name="check" className="shrink-0 text-ok" />
            <span>&ldquo;Invoice totals refactor complete. All tests pass.&rdquo;</span>
          </p>
          <div className="flex flex-wrap gap-3"><SimLabel kind="fictional" compact /><SimLabel kind="course" compact /></div>
        </div>
        <p className="mt-1 text-sm text-ivory-mute">Overnight run · dashboard status: green</p>

        <div className="mt-8">
          <div role="tablist" aria-label="Evidence" className="flex gap-1 overflow-x-auto border-b hairline">
            {TABS.map((t) => {
              const n = flags.filter((f) => EVIDENCE[t].lines.some((l) => l.id === f)).length;
              return (
                <button key={t} type="button" role="tab" id={`${baseId}-tab-${t}`} aria-selected={tab === t} aria-controls={`${baseId}-panel`}
                  tabIndex={tab === t ? 0 : -1}
                  onClick={() => setTab(t)}
                  onKeyDown={(e) => {
                    const i = TABS.indexOf(t);
                    if (e.key === "ArrowRight") setTab(TABS[(i + 1) % TABS.length]!);
                    if (e.key === "ArrowLeft") setTab(TABS[(i + TABS.length - 1) % TABS.length]!);
                  }}
                  className={cn("-mb-px min-h-11 shrink-0 border-b-2 px-3 text-sm transition-colors", tab === t ? "border-accent text-ivory" : "border-transparent text-ivory-mute hover:text-ivory")}>
                  {EVIDENCE[t].title}{n > 0 && <span className="ml-2 font-mono text-accent">{n}</span>}
                </button>
              );
            })}
          </div>
          <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${tab}`} className="mt-4 rounded-[8px] bg-ink-950 py-2 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]">
            <ul>
              {EVIDENCE[tab].lines.map((l) => {
                const on = flags.includes(l.id);
                const verdict = filed?.includes(l.id) ? (l.problem ? "ok" : "bad") : undefined;
                return (
                  <li key={l.id} className={cn("flex flex-wrap items-center justify-between gap-3 border-l-2 px-4 py-1.5 transition-colors", on ? "border-accent bg-accent-soft" : "border-transparent")}>
                    <code className="min-w-0 flex-1 break-words font-mono text-sm text-ivory-dim">{l.text}</code>
                    <span className="flex items-center gap-2">
                      {verdict && <StatusPill tone={verdict}>{verdict === "ok" ? "Real problem" : "Not a problem"}</StatusPill>}
                      <Button variant={on ? "secondary" : "quiet"} icon="flag" aria-pressed={on} aria-label={`Flag: ${l.text}`} onClick={() => toggle(l.id)}>
                        {on ? "Flagged" : "Flag"}
                      </Button>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <Button className="mt-6" variant="primary" disabled={!flags.length} onClick={() => setFiled(flags)}>File findings ({flags.length})</Button>
        {findings && (
          <Feedback className="mt-6" tone={evidenceOk ? "ok" : findings.falseFlags ? "bad" : "warn"}
            title={evidenceOk ? `${findings.correct} of ${PROBLEM_COUNT} problems found` : findings.falseFlags ? "Some findings aren't problems" : `${findings.correct} of ${PROBLEM_COUNT} found — keep looking`}>
            {evidenceOk
              ? ALL_LINES.filter((l) => l.problem && filed!.includes(l.id)).map((l) => l.finding).join(" ")
              : findings.falseFlags
                ? "A false finding wastes the team's morning. Unflag lines that are fine."
                : "The green status hides more. Check every tab."}
          </Feedback>
        )}
      </ExhibitPart>

      <ExhibitPart
        number={2}
        title="Which piece does what?"
        intro="Mission Control runs on nine kinds of configuration. Each answers a different question."
        ready={evidenceOk}
      >
        <ul className="grid gap-x-10 md:grid-cols-2">
          {PURPOSES.map((p) => {
            const id = `${baseId}-${p.component}`;
            const r = mapJudged.results.find((x) => x.component === p.component)!;
            return (
              <li key={p.purpose} className={cn("flex items-center justify-between gap-4 border-b border-l-2 border-b-line/60 py-2 pl-3", mapChecked ? (r.correct ? "border-l-ok/70" : "border-l-bad/70") : "border-l-transparent")}>
                <label htmlFor={id} className="text-sm text-ivory">{p.purpose}</label>
                <select id={id} value={map[p.purpose] ?? ""} onChange={(e) => { setMap((m) => ({ ...m, [p.purpose]: e.target.value as Component | "" })); setMapChecked(false); }}
                  className="min-h-11 shrink-0 rounded-[8px] border border-line/70 bg-ink-900 px-2 text-sm text-ivory">
                  <option value="">Choose…</option>
                  {(Object.keys(COMPONENTS) as Component[]).map((c) => <option key={c} value={c}>{COMPONENTS[c]}</option>)}
                </select>
              </li>
            );
          })}
        </ul>
        <Button className="mt-6" variant="primary" disabled={!mapJudged.allAnswered} onClick={() => setMapChecked(true)}>Check the map</Button>
        {mapChecked && (
          <Feedback className="mt-6" tone={mapJudged.allCorrect ? "ok" : "bad"} title={mapJudged.allCorrect ? "Nine pieces, nine jobs" : `${mapJudged.correctCount} of ${PURPOSES.length} correct`}>
            {mapJudged.allCorrect
              ? "Instructions guide, Skills teach, hooks enforce, modes authorise. Subagents take delegated work; schedules and worktrees decide when and where; the SDK embeds it; plugins share it."
              : "Each component answers exactly one question. Start with the ones you're sure of."}
          </Feedback>
        )}
      </ExhibitPart>
    </div>
  );
}
