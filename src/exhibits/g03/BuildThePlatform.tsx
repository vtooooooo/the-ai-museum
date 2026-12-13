"use client";

import { useState, type DragEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Checklist } from "@/components/ui/Checklist";
import { Feedback, StatusPill } from "@/components/ui/Feedback";
import { SimLabel } from "@/components/ui/SimLabel";
import { cn } from "@/lib/cn";
import { useCompletion } from "@/lib/useCompletion";
import {
  allPlacedCorrectly,
  COMPONENTS,
  isPlatformComplete,
  LAYER_ORDER,
  LAYERS,
  layerStatus,
  momentPasses,
  type Layer,
} from "@/sim/g03/platform";
import type { ExhibitProps } from "../types";

/** Layers are drawn top-down: controls on top, primitives as the foundation. */
const STACK: Layer[] = [...LAYER_ORDER].reverse();

export default function BuildThePlatform({ onComplete }: ExhibitProps) {
  const [placement, setPlacement] = useState<Record<string, Layer | undefined>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [moments, setMoments] = useState<Partial<Record<Layer, boolean>>>({});

  const passedMoments = LAYER_ORDER.filter((l) => moments[l]);
  useCompletion(isPlatformComplete(placement, passedMoments), onComplete);

  const tray = COMPONENTS.filter((c) => !placement[c.id]);
  const sel = COMPONENTS.find((c) => c.id === selected);

  function put(id: string, layer: Layer) {
    setPlacement((p) => ({ ...p, [id]: layer }));
    setSelected(null);
    setMoments({});
  }

  function onDrop(e: DragEvent, layer: Layer) {
    e.preventDefault();
    const id = e.dataTransfer.getData("text/plain");
    if (COMPONENTS.some((c) => c.id === id)) put(id, layer);
  }

  function runMoment(l: Layer) {
    setMoments((m) => ({ ...m, [l]: momentPasses(placement, l) }));
  }

  const chip = (id: string, name: string, extra?: string) => (
    <button
      key={id}
      type="button"
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", id)}
      onClick={() => setSelected(selected === id ? null : id)}
      aria-pressed={selected === id}
      aria-label={`${name}${extra ?? ""}`}
      className={cn(
        "min-h-11 rounded-full border px-4 py-1.5 font-mono text-sm transition-colors",
        selected === id ? "border-accent bg-accent text-ink-950" : "border-accent/40 text-ivory hover:border-accent hover:bg-accent-soft",
      )}
    >
      {name}
    </button>
  );

  return (
    <div>
      <Checklist
        items={[
          { label: "All twelve components in the right layer", done: allPlacedCorrectly(placement) },
          { label: "Launch day survived", done: !!moments.primitives },
          { label: "Demand ×10 survived", done: !!moments.infrastructure },
          { label: "Sarah's audit passed", done: !!moments.controls },
        ]}
      />

      <section aria-label="Parts bin" className="mt-10">
        <div className="flex flex-wrap items-center gap-3">
          <p className="eyebrow">Parts bin · {tray.length} left</p>
          <SimLabel kind="course" compact />
        </div>
        <div className="mt-4 flex min-h-12 flex-wrap gap-2" role="group" aria-label="Unplaced components">
          {tray.map((c) => chip(c.id, c.name))}
          {tray.length === 0 && <p className="text-sm text-ivory-mute">Every component is in the stack.</p>}
        </div>
        <p className="mt-4 min-h-6 text-ivory-dim" aria-live="polite">
          {sel ? `${sel.name}: ${sel.note} Choose its layer.` : "Select a component (or drag it), then place it in a layer."}
        </p>
      </section>

      {/* The stack */}
      <div
        className={cn(
          "mt-8 divide-y divide-accent/15 rounded-[6px] bg-ink-950/70",
          "bg-[linear-gradient(var(--accent-soft)_1px,transparent_1px),linear-gradient(90deg,var(--accent-soft)_1px,transparent_1px)] bg-[size:22px_22px]",
        )}
      >
        {STACK.map((l) => {
          const st = layerStatus(placement, l);
          const here = COMPONENTS.filter((c) => placement[c.id] === l);
          const m = moments[l];
          return (
            <section
              key={l}
              aria-label={`${LAYERS[l].name} layer`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => onDrop(e, l)}
              className={cn(
                "border-l-2 p-5 transition-colors sm:p-6",
                m === false ? "border-l-bad/70" : m ? "border-l-ok/70" : "border-l-transparent",
              )}
            >
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-mono text-xs text-accent">L{LAYER_ORDER.indexOf(l) + 1}</span>
                <h2 className="font-display text-xl text-ivory">{LAYERS[l].name}</h2>
                <span className="text-sm text-ivory-mute">— {LAYERS[l].purpose}</span>
                <span className="ml-auto font-mono text-xs text-ivory-mute">
                  {here.length} / {st.needed}
                </span>
              </div>
              <div className="mt-4 flex min-h-11 flex-wrap gap-2">
                {here.map((c) => chip(c.id, c.name, `. In ${LAYERS[l].name}. Select to move.`))}
                {here.length === 0 && !sel && <span className="inline-flex min-h-11 items-center rounded-full border border-dashed border-line/70 px-4 text-sm text-ivory-mute">Empty layer</span>}
                {sel && (
                  <Button size="sm" variant="secondary" icon="plus" onClick={() => put(sel.id, l)}>
                    Place {sel.name} in {LAYERS[l].name}
                  </Button>
                )}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button size="sm" variant="ghost" icon="play" onClick={() => runMoment(l)}>
                  Test: {LAYERS[l].moment}
                </Button>
                <span className="text-xs text-ivory-mute">{LAYERS[l].momentTest}</span>
                {m !== undefined && <StatusPill tone={m ? "ok" : "bad"}>{m ? "Survived" : "Failed"}</StatusPill>}
              </div>
              {m === false && (
                <p className="mt-3 text-sm text-ivory-dim">
                  {LAYER_ORDER.slice(0, LAYER_ORDER.indexOf(l) + 1)
                    .filter((x) => !layerStatus(placement, x).complete)
                    .map((x) => {
                      const xs = layerStatus(placement, x);
                      return `${LAYERS[x].name}: ${xs.correct} of ${xs.needed} in place${xs.wrong ? `, ${xs.wrong} that ${xs.wrong > 1 ? "don't" : "doesn't"} belong` : ""}. ${LAYERS[x].failure}`;
                    })
                    .join(" ")}
                </p>
              )}
            </section>
          );
        })}
      </div>

      {passedMoments.length === 3 && allPlacedCorrectly(placement) && (
        <Feedback className="mt-8" tone="ok" title="Built, scaled and governed.">
          Build with primitives, scale with infrastructure, run with controls.
        </Feedback>
      )}
    </div>
  );
}
