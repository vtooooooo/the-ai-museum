"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { Feedback } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  checkExplore,
  COMMIT_MESSAGES,
  DIFF_LINES,
  FILES,
  INITIAL_WORKFLOW,
  isWorkflowComplete,
  PLAN,
  REQUIREMENT,
  reviewPlan,
  STATIONS,
  TEST_DECISIONS,
  TESTS_FIRST_RUN,
  type CommitChoice,
  type TestDecision,
  type WorkflowState,
} from "@/sim/g05/workflow";
import type { ExhibitProps } from "../types";

export default function ExplorePlanCodeCommit({ onComplete }: ExhibitProps) {
  const [s, setS] = useState<WorkflowState>(INITIAL_WORKFLOW);
  const [selected, setSelected] = useState<string[]>([]);
  const [exploreMsg, setExploreMsg] = useState<ReturnType<typeof checkExplore> | null>(null);
  const [flagged, setFlagged] = useState<string[]>([]);
  const [planMsg, setPlanMsg] = useState<ReturnType<typeof reviewPlan> | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [decision, setDecision] = useState<TestDecision | null>(null);
  const [commit, setCommit] = useState<CommitChoice | null>(null);
  const reduce = useReducedMotion();

  useCompletion(isWorkflowComplete(s), onComplete);

  // Animate the diff appearing line by line once coding starts.
  useEffect(() => {
    if (s.station !== 2 || revealed === 0 || revealed >= DIFF_LINES.length) return;
    const t = window.setTimeout(() => setRevealed((r) => r + 1), reduce ? 0 : 280);
    return () => window.clearTimeout(t);
  }, [s.station, revealed, reduce]);
  const codingDone = revealed >= DIFF_LINES.length;

  const go = (station: number) => setS((p) => ({ ...p, station }));

  const ROW = "flex w-full items-start gap-3 rounded-[8px] px-3 py-3 text-left transition-colors";
  const ROW_ON = "bg-accent-soft text-ivory";
  const ROW_OFF = "text-ivory-dim hover:bg-ivory/[0.04]";

  return (
    <div>
      <Checklist
        items={[
          { label: "Choose the relevant files", done: s.exploreOk },
          { label: "Catch the flaw, approve the plan", done: s.planOk },
          { label: "Watch the change being made", done: s.coded },
          { label: "Deal with the failing test", done: s.testsOk },
          { label: "Approve a clear commit", done: s.committed },
        ]}
      />

      <blockquote className="mt-10 max-w-3xl border-l-2 border-accent/60 pl-5">
        <p className="eyebrow">Maya&rsquo;s requirement</p>
        <p className="mt-2 font-display text-xl leading-snug text-ivory">{REQUIREMENT}</p>
      </blockquote>

      {/* Station rail */}
      <ol className="mt-12 grid grid-cols-5 gap-1" aria-label="Workflow stations">
        {STATIONS.map((st, i) => {
          const done = [s.exploreOk, s.planOk, s.coded, s.testsOk, s.committed][i];
          const current = s.station === i;
          return (
            <li key={st.id} aria-current={current ? "step" : undefined} className="flex flex-col items-center gap-2 text-center">
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full border font-mono text-sm",
                  done ? "border-accent bg-accent text-ink-950" : current ? "border-accent text-accent" : "border-line text-ivory-mute",
                )}
              >
                {done ? <Icon name="check" size={16} /> : i + 1}
              </span>
              <span className={cn("text-xs sm:text-sm", current ? "text-ivory" : "text-ivory-mute")}>{st.name}</span>
            </li>
          );
        })}
      </ol>

      <section aria-label={`Station: ${STATIONS[s.station]!.name}`} className="mt-10 border-t hairline pt-10" key={s.station}>
        <h3 className="font-display text-2xl text-ivory animate-rise">
          {STATIONS[s.station]!.name} <span className="text-ivory-mute">· {STATIONS[s.station]!.verb}</span>
        </h3>

        {s.station === 0 && (
          <div className="mt-3 space-y-6">
            <p className="max-w-2xl text-ivory-dim">Atlas reads whatever you point it at. Which files does this change actually touch?</p>
            <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2">
              {FILES.map((f) => {
                const on = selected.includes(f.path);
                return (
                  <li key={f.path}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        setSelected((p) => (on ? p.filter((x) => x !== f.path) : [...p, f.path]));
                        setExploreMsg(null);
                      }}
                      className={cn(ROW, on ? ROW_ON : ROW_OFF)}
                    >
                      <span className={cn("mt-1.5 h-3 w-3 shrink-0 rounded-sm border", on ? "border-accent bg-accent" : "border-ivory-mute")} aria-hidden="true" />
                      <span>
                        <span className="block font-mono text-sm text-ivory">{f.path}</span>
                        <span className="block text-xs text-ivory-mute">{f.purpose}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <Button variant="primary" disabled={selected.length === 0} onClick={() => {
              const r = checkExplore(selected);
              setExploreMsg(r);
              if (r.ok) setS((p) => ({ ...p, exploreOk: true }));
            }}>
              Share these files with Atlas
            </Button>
            {exploreMsg && (
              <Feedback tone={exploreMsg.ok ? "ok" : "bad"} title={exploreMsg.ok ? "Good scope" : "Not quite the right files"}>
                {exploreMsg.ok
                  ? "Four files, all relevant. Atlas now understands the form, the machine model, notifications and existing tests."
                  : [
                      exploreMsg.missed.length > 0 && `Missing ${exploreMsg.missed.length} file(s) the change depends on.`,
                      exploreMsg.extra.length > 0 && `${exploreMsg.extra.length} file(s) have nothing to do with maintenance requests — they'd only crowd Atlas's context.`,
                    ]
                      .filter(Boolean)
                      .join(" ")}
              </Feedback>
            )}
            {s.exploreOk && <Button iconRight="arrow-right" onClick={() => go(1)}>Go to Plan</Button>}
          </div>
        )}

        {s.station === 1 && (
          <div className="mt-3 space-y-6">
            <p className="max-w-2xl text-ivory-dim">Atlas proposes a plan; nothing has changed yet. Flag any step you won&rsquo;t allow.</p>
            <ol className="max-w-3xl divide-y divide-line/60">
              {PLAN.map((step, i) => {
                const on = flagged.includes(step.id);
                return (
                  <li key={step.id} className="flex items-center gap-4 py-2">
                    <span className="font-mono text-sm text-accent">{i + 1}</span>
                    <span className={cn("flex-1", on ? "text-ivory-mute line-through decoration-bad" : "text-ivory")}>{step.text}</span>
                    <Button variant="ghost" icon="flag" aria-pressed={on} aria-label={`${on ? "Unflag" : "Flag"} step ${i + 1}`}
                      onClick={() => { setFlagged((p) => (on ? p.filter((x) => x !== step.id) : [...p, step.id])); setPlanMsg(null); }}>
                      {on ? "Flagged" : "Flag"}
                    </Button>
                  </li>
                );
              })}
            </ol>
            <Button variant="primary" onClick={() => {
              const r = reviewPlan(flagged);
              setPlanMsg(r);
              if (r.ok) setS((p) => ({ ...p, planOk: true }));
            }}>
              Approve the plan
            </Button>
            {planMsg && (
              <Feedback tone={planMsg.ok ? "ok" : "bad"} title={planMsg.ok ? "Plan approved" : "Plan not approved"}>
                {planMsg.message} {planMsg.ok && PLAN.find((p) => p.flawed)?.why}
              </Feedback>
            )}
            {s.planOk && <Button iconRight="arrow-right" onClick={() => go(2)}>Go to Code</Button>}
          </div>
        )}

        {s.station === 2 && (
          <div className="mt-3 space-y-6">
            <p className="max-w-2xl text-ivory-dim">Atlas implements the approved plan. Watch the changes appear.</p>
            <div className="overflow-x-auto rounded-[8px] bg-ink-950 py-2 font-mono text-[0.8rem] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)]" aria-live="polite">
              {DIFF_LINES.slice(0, revealed).map((l, i) => (
                <div key={i} className={cn("flex gap-3 px-4 py-1 animate-rise", l.kind === "add" && "bg-ok/10 text-ok", l.kind === "ctx" && "text-ivory-mute")}>
                  <span className="w-44 shrink-0 truncate text-ivory-mute">{l.file}</span>
                  <span aria-hidden="true">{l.kind === "add" ? "+" : " "}</span>
                  <span className="whitespace-pre">{l.text}</span>
                </div>
              ))}
              {revealed === 0 && <p className="px-4 py-4 text-ivory-mute">No changes yet.</p>}
            </div>
            {revealed === 0 && <Button variant="primary" icon="play" onClick={() => setRevealed(1)}>Let Atlas implement the plan</Button>}
            {codingDone && (
              <>
                <Feedback tone="info" title="Change made">Four files changed, exactly as planned — no surprises outside the plan.</Feedback>
                <Button iconRight="arrow-right" onClick={() => setS((p) => ({ ...p, coded: true, station: 3 }))}>Go to Test</Button>
              </>
            )}
          </div>
        )}

        {s.station === 3 && (
          <div className="mt-3 space-y-6">
            <ul className="space-y-1.5 rounded-[8px] bg-ink-950 px-4 py-3 font-mono text-sm" aria-label="Test results">
              {(s.testsOk ? TESTS_FIRST_RUN.map((t) => ({ ...t, pass: true })) : TESTS_FIRST_RUN).map((t) => (
                <li key={t.name} className={cn("flex items-center gap-2", t.pass ? "text-ok" : "text-bad")}>
                  <Icon name={t.pass ? "check" : "cross"} size={15} />
                  <span>{t.pass ? "PASS" : "FAIL"}</span>
                  <span className="text-ivory-dim">{t.name}</span>
                </li>
              ))}
            </ul>
            {!s.testsOk && (
              <div role="group" aria-label="What do you do with the failing test?">
                <p className="eyebrow">One test fails. What do you do?</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(Object.keys(TEST_DECISIONS) as TestDecision[]).map((d) => (
                    <button key={d} type="button" aria-pressed={decision === d}
                      onClick={() => { setDecision(d); if (TEST_DECISIONS[d].ok) setS((p) => ({ ...p, testsOk: true })); }}
                      className={cn("min-h-11 rounded-full border px-4 py-2 text-left text-sm transition-colors", decision === d ? "border-accent bg-accent-soft text-ivory" : "border-line/70 text-ivory-dim hover:border-ivory-mute hover:text-ivory")}>
                      {TEST_DECISIONS[d].label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {decision && (
              <Feedback tone={TEST_DECISIONS[decision].ok ? "ok" : "bad"} title={TEST_DECISIONS[decision].ok ? "Fixed and re-run" : "That would hide the problem"}>
                {TEST_DECISIONS[decision].consequence}
              </Feedback>
            )}
            {s.testsOk && <Button iconRight="arrow-right" onClick={() => go(4)}>Go to Commit</Button>}
          </div>
        )}

        {s.station === 4 && (
          <div className="mt-3 space-y-6">
            <p className="max-w-2xl text-ivory-dim">Atlas offers three commit messages. Which one do you approve?</p>
            <div role="group" aria-label="Commit message" className="max-w-3xl space-y-1">
              {(Object.keys(COMMIT_MESSAGES) as CommitChoice[]).map((c) => (
                <button key={c} type="button" aria-pressed={commit === c} disabled={s.committed}
                  onClick={() => { setCommit(c); if (COMMIT_MESSAGES[c].ok) setS((p) => ({ ...p, committed: true })); }}
                  className={cn(ROW, "font-mono text-sm", commit === c ? ROW_ON : ROW_OFF, "disabled:cursor-default")}>
                  <span aria-hidden="true" className="text-ivory-mute">$</span>
                  <span>{COMMIT_MESSAGES[c].text}</span>
                </button>
              ))}
            </div>
            {commit && (
              <Feedback tone={COMMIT_MESSAGES[commit].ok ? "ok" : "bad"} title={COMMIT_MESSAGES[commit].ok ? "Committed" : "Ask for a better message"}>
                {COMMIT_MESSAGES[commit].feedback}
              </Feedback>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
