"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  buildRequest,
  classify,
  EMPTY_REQUEST,
  isRequestComplete,
  MESSAGE_TEXT,
  sendRequest,
  SYSTEM_TEXT,
  type MaxTokens,
  type MessageSlot,
  type ModelSlot,
  type Observed,
  type RequestResult,
  type RequestSlots,
  type SystemSlot,
} from "@/sim/g03/request";
import type { ExhibitProps } from "../types";
import { Blueprint } from "./Blueprint";

const STAGES = ["Portal", "API", "Model", "Response"] as const;
const STEP_MS = 320;

function Pipeline({ phase, failed }: { phase: number; failed: boolean }) {
  const x0 = 60;
  const gap = 520 / 3;
  const reachedX = x0 + Math.min(Math.max(phase, 0), failed ? 1 : 3) * gap;
  return (
    <svg viewBox="0 0 640 96" className="mx-auto w-full max-w-3xl" role="img" aria-label={phase < 0 ? "Request pipeline, idle" : `Request at stage: ${STAGES[Math.min(phase, 3)]}`}>
      <line x1={x0} y1={36} x2={x0 + 3 * gap} y2={36} strokeWidth={2} strokeDasharray="4 6" className="stroke-line" />
      {phase >= 0 && <line x1={x0} y1={36} x2={reachedX} y2={36} strokeWidth={3} className={cn("transition-all duration-300", failed && phase >= 1 ? "stroke-bad" : "stroke-accent")} />}
      {STAGES.map((s, i) => {
        const x = x0 + i * gap;
        const reached = phase >= i && !(failed && i > 1);
        const stoppedHere = failed && i === 1 && phase >= 1;
        return (
          <g key={s}>
            <rect x={x - 20} y={16} width={40} height={40} rx={8} strokeWidth={1.5} className={cn("transition-colors", reached ? (stoppedHere ? "fill-ink-850 stroke-bad" : "fill-accent-soft stroke-accent") : "fill-ink-900 stroke-line")} />
            <text x={x} y={84} textAnchor="middle" className={cn("font-mono text-[12px] uppercase tracking-wider", reached ? (stoppedHere ? "fill-bad" : "fill-ivory") : "fill-ivory-mute")}>
              {s}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function BehindTheConversation({ onComplete }: ExhibitProps) {
  const [slots, setSlots] = useState<RequestSlots>(EMPTY_REQUEST);
  const [phase, setPhase] = useState(-1);
  const [result, setResult] = useState<RequestResult | null>(null);
  const [seen, setSeen] = useState<Observed[]>([]);
  const [shown, setShown] = useState(false);

  useCompletion(isRequestComplete(seen), onComplete);

  const sending = phase >= 0 && !shown;
  const failedEarly = !!result && !result.ok;
  const lastPhase = failedEarly ? 1 : 3;

  useEffect(() => {
    if (!result || shown) return;
    if (phase >= lastPhase) {
      const t = window.setTimeout(() => {
        setShown(true);
        const o = classify(result);
        setSeen((s) => (s.includes(o) ? s : [...s, o]));
      }, STEP_MS);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setPhase((p) => p + 1), STEP_MS);
    return () => window.clearTimeout(t);
  }, [phase, result, shown, lastPhase]);

  function update<K extends keyof RequestSlots>(k: K, v: RequestSlots[K]) {
    setSlots((s) => ({ ...s, [k]: v }));
  }

  function send() {
    setResult(sendRequest(slots));
    setShown(false);
    setPhase(0);
  }

  const outcomeLabel: Record<Observed, string> = { success: "Complete answer", error: "Rejected request", truncated: "Truncated answer" };

  return (
    <div>
      <Checklist
        items={[
          { label: "Get a complete answer", done: seen.includes("success") },
          { label: "See a request fail or get cut short", done: seen.includes("error") || seen.includes("truncated") },
        ]}
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Assembler */}
        <section aria-labelledby="btc-assemble" className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="btc-assemble" className="font-display text-2xl text-ivory">Assemble the request</h2>
            <SimLabel kind="course" compact />
          </div>
          <ChoiceChips<ModelSlot>
            legend="model"
            value={slots.model}
            onChange={(v) => update("model", v)}
            options={[
              { value: "haiku", label: "Haiku" },
              { value: "sonnet", label: "Sonnet" },
              { value: "opus", label: "Opus" },
            ]}
          />
          <ChoiceChips<SystemSlot>
            legend="system"
            value={slots.system}
            onChange={(v) => update("system", v)}
            options={[
              { value: "none", label: "No system prompt" },
              { value: "maintenance", label: "Maintenance assistant", description: "Role + output format" },
            ]}
          />
          <ChoiceChips<MessageSlot>
            legend="messages"
            value={slots.message}
            onChange={(v) => update("message", v)}
            options={[
              { value: "none", label: "Empty list" },
              { value: "summarise", label: "Summarise ticket #4471" },
            ]}
          />
          <ChoiceChips<`${MaxTokens}`>
            legend="max_tokens"
            value={`${slots.maxTokens}`}
            onChange={(v) => update("maxTokens", Number(v) as MaxTokens)}
            options={[
              { value: "20", label: "20" },
              { value: "400", label: "400" },
              { value: "1000", label: "1000" },
            ]}
          />
          <Button variant="primary" icon="play" disabled={sending} onClick={send}>
            Send request
          </Button>
        </section>

        {/* Preview */}
        <div className="space-y-4">
          <CodeBlock label="POST /v1/messages · request body (illustrative shape)" code={JSON.stringify(buildRequest(slots), null, 2)} />
          <details className="text-sm text-ivory-mute">
            <summary className="min-h-11 cursor-pointer py-2 hover:text-ivory">What the text slots contain</summary>
            <p className="mt-1"><strong className="text-ivory-dim">system:</strong> {SYSTEM_TEXT}</p>
            <p className="mt-1"><strong className="text-ivory-dim">message:</strong> {MESSAGE_TEXT}</p>
          </details>
        </div>
      </div>

      <Blueprint label="Lifecycle" className="mt-14">
        <Pipeline phase={phase} failed={failedEarly} />
        <div aria-live="polite" className="mx-auto mt-6 max-w-3xl">
          {sending && <p className="text-sm text-ivory-dim">Travelling: {STAGES[Math.min(phase, 3)]}…</p>}
          {shown && result && (
            <div className="animate-rise space-y-4">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <StatusPill tone={result.ok ? (result.stopReason === "end_turn" ? "ok" : "warn") : "bad"}>HTTP {result.status}</StatusPill>
                {result.ok && <span className="font-mono text-xs text-ivory-dim">stop_reason: &quot;{result.stopReason}&quot;</span>}
                {result.ok && (
                  <span className="font-mono text-xs text-ivory-dim">
                    usage: {result.usage.input_tokens} in · {result.usage.output_tokens} out
                  </span>
                )}
                <SimLabel kind="illustrative" compact />
                <SimLabel kind="simulation" compact />
              </div>
              {result.ok ? (
                <p className={cn("border-l-2 pl-5 text-lg text-ivory", result.stopReason === "max_tokens" ? "border-warn/70" : "border-accent/60")}>
                  {result.text}
                  {result.stopReason === "max_tokens" && <span className="text-warn"> ▍</span>}
                </p>
              ) : (
                <p className="border-l-2 border-bad/70 pl-5 font-mono text-sm text-bad">error: {result.error}</p>
              )}
              <Feedback
                tone={!result.ok ? "bad" : result.stopReason === "max_tokens" ? "warn" : "ok"}
                title={!result.ok ? "Rejected before it reached the model." : result.stopReason === "max_tokens" ? "Cut off: the output limit was reached." : "A complete answer."}
              >
                {!result.ok
                  ? result.hint
                  : result.stopReason === "max_tokens"
                    ? "The model stopped mid-sentence because max_tokens was too small. Your application must check stop_reason before showing this to a technician."
                    : slots.system === "none"
                      ? "It worked. Try adding the system prompt and compare: same message, different shape of answer."
                      : "The system prompt shaped the format. The usage line is what your team would monitor."}
              </Feedback>
            </div>
          )}
          {phase < 0 && <p className="text-center text-sm text-ivory-mute">Nothing sent yet.</p>}
        </div>
      </Blueprint>

      {seen.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <p className="eyebrow">Observed so far</p>
          <ul className="flex flex-wrap gap-2">
            {seen.map((o) => (
              <li key={o}>
                <StatusPill tone={o === "success" ? "ok" : o === "truncated" ? "warn" : "bad"}>{outcomeLabel[o]}</StatusPill>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
