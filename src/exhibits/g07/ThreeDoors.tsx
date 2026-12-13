"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { Feedback } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { SortBoard } from "@/components/ui/SortBoard";
import { useCompletion } from "@/lib/useCompletion";
import { DOORS, judgeDoors, SCENARIOS, type Door } from "@/sim/g07/doors";
import type { ExhibitProps } from "../types";

function DoorGlyph({ door }: { door: Door }) {
  return (
    <svg width="26" height="34" viewBox="0 0 26 34" aria-hidden="true" className="shrink-0 text-accent">
      <path d="M2 33V4a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v29" fill="none" stroke="currentColor" strokeWidth="1.6" />
      {door === "tools" && <path d="M8 14l5-5 5 5M13 9v14" fill="none" stroke="currentColor" strokeWidth="1.6" />}
      {door === "resources" && <path d="M7 10h12M7 15h12M7 20h8" stroke="currentColor" strokeWidth="1.6" />}
      {door === "prompts" && <circle cx="13" cy="15" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />}
      <circle cx="19" cy="22" r="1.3" fill="currentColor" />
    </svg>
  );
}

export default function ThreeDoors({ onComplete }: ExhibitProps) {
  const [assignment, setAssignment] = useState<Record<string, string | undefined>>({});
  const [checked, setChecked] = useState(false);

  const judged = judgeDoors(assignment);
  const ok = checked && judged.allCorrect;
  useCompletion(ok, onComplete);

  const verdicts = checked ? Object.fromEntries(judged.results.map((r) => [r.id, r.correct ? "ok" : "bad"] as const)) : undefined;
  const wrong = checked ? SCENARIOS.filter((s) => assignment[s.id] !== s.door) : [];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div className="space-y-2">
          <p className="text-ivory-dim">An MCP server can offer three kinds of things. The question is always: <span className="text-ivory">who decides when it&rsquo;s used?</span> Send each request through the right door.</p>
          <SimLabel kind="course" compact />
        </div>
        <Checklist items={[{ label: "Place all eight requests", done: judged.allPlaced }, { label: "Every request through the right door", done: ok }]} />
      </div>

      <SortBoard
        items={SCENARIOS.map((s) => ({ id: s.id, name: s.text, label: s.text }))}
        bins={(Object.keys(DOORS) as Door[]).map((d) => ({
          id: d,
          name: DOORS[d].name,
          label: <span className="flex items-center gap-3"><DoorGlyph door={d} /><span>{DOORS[d].name}<span className="block text-xs text-accent">{DOORS[d].who}</span></span></span>,
          hint: DOORS[d].detail,
        }))}
        assignment={assignment}
        onAssign={(item, bin) => { setAssignment((a) => ({ ...a, [item]: bin ?? undefined })); setChecked(false); }}
        verdicts={verdicts}
      />

      <Button variant="secondary" disabled={!judged.allPlaced} onClick={() => setChecked(true)}>Open the doors</Button>
      {checked && (
        <Feedback tone={ok ? "ok" : "bad"} title={ok ? "Every request through the right door" : `${judged.correctCount} of ${SCENARIOS.length} correct`}>
          {ok ? "Tools: the model decides. Resources: the app decides. Prompts: the user decides." : wrong.map((s) => s.why).join(" ")}
        </Feedback>
      )}
    </div>
  );
}
