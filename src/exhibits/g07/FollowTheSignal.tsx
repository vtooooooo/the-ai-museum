"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Feedback } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  canSend, CHOICE_STEP, isSignalComplete, judgeTool, PARTIES, QUESTION, STEPS, TOOL_LIST, TRANSPORTS,
  type Party, type ToolName, type Transport,
} from "@/sim/g07/signal";
import type { ExhibitProps } from "../types";

const col = (p: Party) => PARTIES.findIndex((x) => x.id === p);
const X = (i: number) => 12.5 + i * 25; // percentage centres of the four lanes

export default function FollowTheSignal({ onComplete }: ExhibitProps) {
  const [sent, setSent] = useState(0);
  const [tool, setTool] = useState<ToolName | null>(null);
  const [transport, setTransport] = useState<Transport>("stdio");
  const [seen, setSeen] = useState<Transport[]>(["stdio"]);

  useCompletion(isSignalComplete(sent, seen), onComplete);

  const next = STEPS[sent];
  const atChoice = sent === CHOICE_STEP;
  const verdict = tool ? judgeTool(tool) : null;
  const done = sent >= STEPS.length;

  return (
    <div>
      <Checklist
        items={[
          { label: "Discover the server's tools", done: sent > 3 },
          { label: "Choose the right tool", done: sent > CHOICE_STEP },
          { label: "Complete the round trip", done: done },
          { label: "Try both transports", done: seen.length === 2 },
        ]}
      />

      <div className="mt-10 flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-sm text-ivory-mute"><span className="font-semibold text-ivory-dim">Maya</span> asks the assistant</p>
          <blockquote className="mt-1 font-display text-2xl leading-snug text-ivory">&ldquo;{QUESTION}&rdquo;</blockquote>
          <p className="mt-3 text-ivory-dim">Send each message yourself and watch it cross the protocol.</p>
        </div>
        <div className="flex flex-wrap gap-3"><SimLabel kind="course" compact /><SimLabel kind="fictional" compact /></div>
      </div>

      <ChoiceChips<Transport>
        className="mt-8"
        legend="Transport between client and server"
        value={transport}
        onChange={(t) => { setTransport(t); setSeen((s) => (s.includes(t) ? s : [...s, t])); }}
        options={(Object.keys(TRANSPORTS) as Transport[]).map((t) => ({ value: t, label: TRANSPORTS[t].name, description: TRANSPORTS[t].detail }))}
      />

      {/* Sequence diagram */}
      <div className="mt-10 rounded-[8px] bg-ink-950/70 p-3 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] sm:p-6">
        <div className="grid grid-cols-4 gap-1 text-center">
          {PARTIES.map((p) => (
            <div key={p.id} className="border-b border-line/70 px-1 pb-2">
              <p className="text-sm text-ivory">{p.name}</p>
              <p className="hidden text-xs text-ivory-mute sm:block">{p.sub}</p>
            </div>
          ))}
        </div>
        <div className="relative mt-2">
          {/* lifelines */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
            {PARTIES.map((p, i) => <line key={p.id} x1={`${X(i)}%`} x2={`${X(i)}%`} y1="0" y2="100%" className="stroke-line" strokeDasharray="3 4" />)}
            <text x="50%" y="12" textAnchor="middle" className="fill-accent font-mono text-[10px]">{transport === "stdio" ? "stdio · local process" : "HTTP · remote"}</text>
          </svg>
          <ol className="relative space-y-1 pt-5" aria-label="Messages sent">
            {STEPS.slice(0, sent).map((s, i) => {
              const a = col(s.from), b = col(s.to);
              const left = Math.min(X(a), X(b)), width = Math.abs(X(b) - X(a));
              const rightward = b > a;
              const protocol = (s.from === "client" && s.to === "server") || (s.from === "server" && s.to === "client");
              return (
                <li key={s.id} className="relative h-11">
                  <span className="sr-only">{`${i + 1}. ${PARTIES[a]!.name} to ${PARTIES[b]!.name}: ${s.title}`}</span>
                  <span aria-hidden="true" className="absolute top-1 text-[11px] text-ivory-dim" style={{ left: `${left}%`, width: `${width}%`, textAlign: "center" }}>{s.title}</span>
                  <svg aria-hidden="true" className="absolute top-6 h-3 animate-rise overflow-visible" style={{ left: `${left}%`, width: `${width}%` }} preserveAspectRatio="none" viewBox="0 0 100 12">
                    <line x1="0" x2="100" y1="6" y2="6" className={cn(protocol ? "stroke-accent" : "stroke-ivory-mute")} strokeWidth={protocol ? 2 : 1.4} strokeDasharray={protocol && transport === "http" ? "6 3" : undefined} vectorEffect="non-scaling-stroke" />
                    <polygon points={rightward ? "100,6 94,1 94,11" : "0,6 6,1 6,11"} className={protocol ? "fill-accent" : "fill-ivory-mute"} />
                  </svg>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* The message about to be sent */}
      {!done && next && (
        <div className="mt-8 max-w-3xl space-y-4 border-l-2 border-accent/60 pl-5">
          <p className="eyebrow">Next · {PARTIES[col(next.from)]!.name} → {PARTIES[col(next.to)]!.name}</p>
          <p className="text-ivory">{next.title}</p>
          {atChoice ? (
            <ChoiceChips<ToolName>
              legend="Which tool should Claude call?"
              layout="stack"
              value={tool}
              onChange={setTool}
              options={TOOL_LIST.map((t) => ({ value: t.name, label: <span className="font-mono">{t.name}</span>, description: t.description }))}
            />
          ) : (
            <pre className="overflow-x-auto rounded-[8px] bg-ink-900 p-3 font-mono text-xs text-ivory-dim">{next.message}</pre>
          )}
          {atChoice && verdict && <Feedback tone={verdict.ok ? "ok" : "bad"} title={verdict.ok ? "Good choice" : "Not that one"}>{verdict.message}</Feedback>}
          <Button variant="primary" iconRight="arrow-right" disabled={!canSend(sent, tool)} onClick={() => setSent((n) => n + 1)}>Send message</Button>
        </div>
      )}

      {done && (
        <Feedback className="mt-8" tone="ok" title="Round trip complete">
          Ten messages: connect, discover, decide, call, query, return, answer. Claude chose the tool; the server touched the real system; the client carried every message {seen.length === 2 ? "— over whichever transport you picked." : ". Now switch the transport — the conversation stays the same."}
        </Feedback>
      )}
    </div>
  );
}
