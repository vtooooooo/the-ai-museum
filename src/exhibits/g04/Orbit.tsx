import { cn } from "@/lib/cn";

const NODES = [
  { id: "observe", label: "Observe" },
  { id: "decide", label: "Decide" },
  { id: "act", label: "Act" },
  { id: "verify", label: "Verify" },
] as const;

export type OrbitPhase = (typeof NODES)[number]["id"] | "pause" | "stop" | null;

/** The lab's orbit loop: four stations on a ring, the active one lit. Decorative; state is also given in text. */
export function Orbit({ phase, laps, tone = "accent", finished = false }: { phase: OrbitPhase; laps?: number; tone?: "accent" | "bad" | "warn" | "ok"; finished?: boolean }) {
  const idx = NODES.findIndex((n) => n.id === phase);
  const angle = idx >= 0 ? -90 + idx * 90 : -90;
  const rad = (angle * Math.PI) / 180;
  const ring = { accent: "stroke-accent", bad: "stroke-bad", warn: "stroke-warn", ok: "stroke-ok" }[tone];
  return (
    <svg viewBox="-50 -4 320 232" className="mx-auto w-full max-w-80" aria-hidden="true">
      <circle cx={110} cy={110} r={96} fill="none" strokeWidth={1} className="stroke-line" strokeDasharray="2 6" />
      <circle cx={110} cy={110} r={74} fill="none" strokeWidth={2} className={cn("transition-colors", phase ? ring : "stroke-line")} />
      {NODES.map((n, i) => {
        const a = ((-90 + i * 90) * Math.PI) / 180;
        const x = 110 + 74 * Math.cos(a);
        const y = 110 + 74 * Math.sin(a);
        const on = i === idx;
        return (
          <g key={n.id}>
            <circle cx={x} cy={y} r={on ? 15 : 11} className={cn("transition-all duration-300", on ? "fill-accent" : "fill-ink-850 stroke-line")} strokeWidth={1.5} />
            <text x={x} y={i === 0 ? y - 22 : i === 2 ? y + 30 : y + 4} dx={i === 1 ? 22 : i === 3 ? -22 : 0} textAnchor={i === 1 ? "start" : i === 3 ? "end" : "middle"} className={cn("text-[11px]", on ? "fill-ivory" : "fill-ivory-mute")}>
              {n.label}
            </text>
          </g>
        );
      })}
      {idx >= 0 && <circle cx={110 + 52 * Math.cos(rad)} cy={110 + 52 * Math.sin(rad)} r={4} className="fill-ivory transition-all duration-300" />}
      <text x={110} y={106} textAnchor="middle" className="fill-ivory font-mono text-[12px]">
        {phase === "stop" ? "STOPPED" : finished ? "DONE" : phase === "pause" ? "WAITING" : phase ? "RUNNING" : "IDLE"}
      </text>
      {laps !== undefined && (
        <text x={110} y={124} textAnchor="middle" className="fill-ivory-mute font-mono text-[10px]">
          step {laps}
        </text>
      )}
    </svg>
  );
}
