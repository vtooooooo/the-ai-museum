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

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="rounded-[12px] border border-dashed border-accent/50 bg-ink-950/60 p-4">
          <p className="eyebrow">Maya&rsquo;s requirement · pinned to the drafting table</p>
          <p className="mt-1 text-ivory">{REQUIREMENT}</p>
        </div>
        <Checklist
          items={[
            { label: "Choose the relevant files", done: s.exploreOk },
            { label: "Catch the flaw, approve the plan", done: s.planOk },
            { label: "Watch the change being made", done: s.coded },
            { label: "Deal with the failing test", done: s.testsOk },
            { label: "Approve a clear commit", done: s.committed },
          ]}
        />
      </div>

      {/* Station rail */}
      <ol className="grid grid-cols-5 gap-1" aria-label="Workflow stations">
        {STATIONS.map((st, i) => {
          const done = [s.exploreOk, s.planOk, s.coded, s.testsOk, s.committed][i];
          const current = s.station === i;
          return (
            <li key={st.id} aria-current={current ? "step" : undefined} className="flex flex-col items-center gap-2 text-center">
              <span
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full border-2 font-mono text-sm",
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

      <section aria-label={`Station: ${STATIONS[s.station]!.name}`} className="rounded-[14px] border hairline bg-ink-950 p-5 sm:p-6">
        <h3 className="font-display text-2xl text-ivory">
          {STATIONS[s.station]!.name} · <span className="text-ivory-dim">{STATIONS[s.station]!.verb}</span>
        </h3>

        {s.station === 0 && (
          <div className="mt-4 space-y-4">
            <p className="text-ivory-dim">Atlas will read whatever you point it at. Which files does this change actually touch?</p>
            <ul className="grid gap-2 sm:grid-cols-2">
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
                      className={cn(
                        "flex w-full items-start gap-3 rounded-[10px] border px-3 py-2 text-left",
                        on ? "border-accent bg-accent-soft" : "border-line bg-ink-850 hover:border-ivory-mute",
                      )}
                    >
                      <span className={cn("mt-1 h-3 w-3 shrink-0 rounded-sm border", on ? "border-accent bg-accent" : "border-ivory-mute")} aria-hidden="true" />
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
          <div className="mt-4 space-y-4">
            <p className="text-ivory-dim">Atlas proposes a plan. Nothing has changed yet. Flag any step you won&rsquo;t allow.</p>
            <ol className="space-y-2">
              {PLAN.map((step, i) => {
                const on = flagged.includes(step.id);
                return (
                  <li key={step.id} className={cn("flex items-start gap-3 rounded-[10px] border px-3 py-2.5", on ? "border-bad/60 bg-bad/10" : "border-line")}>
                    <span className="mt-0.5 font-mono text-sm text-accent">{i + 1}</span>
                    <span className={cn("flex-1 text-ivory", on && "line-through decoration-bad")}>{step.text}</span>
                    <Button size="sm" variant="ghost" icon="flag" aria-pressed={on} aria-label={`${on ? "Unflag" : "Flag"} step ${i + 1}`}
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
          <div className="mt-4 space-y-4">
            <p className="text-ivory-dim">Atlas implements the approved plan. You watch the changes appear.</p>
            <div className="overflow-x-auto rounded-[10px] border hairline bg-ink-900 font-mono text-[0.8rem]" aria-live="polite">
              {DIFF_LINES.slice(0, revealed).map((l, i) => (
                <div key={i} className={cn("flex gap-3 px-3 py-1 animate-rise", l.kind === "add" && "bg-ok/10 text-ok", l.kind === "ctx" && "text-ivory-mute")}>
                  <span className="w-44 shrink-0 truncate text-ivory-mute">{l.file}</span>
                  <span aria-hidden="true">{l.kind === "add" ? "+" : " "}</span>
                  <span className="whitespace-pre">{l.text}</span>
                </div>
              ))}
              {revealed === 0 && <p className="px-3 py-4 text-ivory-mute">No changes yet.</p>}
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
          <div className="mt-4 space-y-4">
            <ul className="space-y-1 font-mono text-sm" aria-label="Test results">
              {(s.testsOk ? TESTS_FIRST_RUN.map((t) => ({ ...t, pass: true })) : TESTS_FIRST_RUN).map((t) => (
                <li key={t.name} className={cn("flex items-center gap-2", t.pass ? "text-ok" : "text-bad")}>
                  <Icon name={t.pass ? "check" : "cross"} size={15} />
                  <span>{t.pass ? "PASS" : "FAIL"}</span>
                  <span className="text-ivory-dim">{t.name}</span>
                </li>
              ))}
            </ul>
            {!s.testsOk && (
              <div role="group" aria-label="What do you do with the failing test?" className="grid gap-2 md:grid-cols-3">
                {(Object.keys(TEST_DECISIONS) as TestDecision[]).map((d) => (
                  <button key={d} type="button" aria-pressed={decision === d}
                    onClick={() => { setDecision(d); if (TEST_DECISIONS[d].ok) setS((p) => ({ ...p, testsOk: true })); }}
                    className={cn("rounded-[10px] border p-3 text-left text-sm", decision === d ? "border-accent bg-accent-soft text-ivory" : "border-line bg-ink-850 text-ivory-dim hover:border-ivory-mute")}>
                    {TEST_DECISIONS[d].label}
                  </button>
                ))}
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
          <div className="mt-4 space-y-4">
            <p className="text-ivory-dim">Atlas offers three commit messages. Which one do you approve?</p>
            <div role="group" aria-label="Commit message" className="space-y-2">
              {(Object.keys(COMMIT_MESSAGES) as CommitChoice[]).map((c) => (
                <button key={c} type="button" aria-pressed={commit === c} disabled={s.committed}
                  onClick={() => { setCommit(c); if (COMMIT_MESSAGES[c].ok) setS((p) => ({ ...p, committed: true })); }}
                  className={cn("block w-full rounded-[10px] border px-4 py-2.5 text-left font-mono text-sm", commit === c ? "border-accent bg-accent-soft text-ivory" : "border-line bg-ink-850 text-ivory-dim hover:border-ivory-mute")}>
                  {COMMIT_MESSAGES[c].text}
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
