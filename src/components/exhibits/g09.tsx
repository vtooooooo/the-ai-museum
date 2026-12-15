"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { day, useDay } from "@/lib/day/store";
import { compare, DIRS, goal, hint, makeMaze, ROUND_SEEDS, routeCells, solve, START, step, type Dir, type Pos, type RoundResult } from "@/sim/maze";
import { plural } from "@/sim/text";
import { Choice, Go, Note, Says, type ExhibitProps } from "./kit";
import { Icon } from "@/components/ui/Icon";

const CELL = 44;

/** A playable maze: arrow keys or the on-screen buttons. Time starts at your first move. */
function Maze({ seed, mode = "none", onFinish, label }: { seed: number; mode?: "none" | "hints" | "plan"; onFinish: (r: RoundResult) => void; label: string }) {
  const maze = useMemo(() => makeMaze(seed), [seed]);
  const optimal = useMemo(() => solve(maze, START).length, [maze]);
  const plan = useMemo(() => (mode === "plan" ? routeCells(maze, START) : []), [maze, mode]);
  const [pos, setPos] = useState<Pos>(START);
  const [moves, setMoves] = useState(0);
  const [hints, setHints] = useState(0);
  const [shownHint, setShownHint] = useState<Dir[]>([]);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [result, setResult] = useState<RoundResult | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const end = goal(maze);

  useEffect(() => {
    if (startedAt === null || result) return;
    const t = setInterval(() => setNow(performance.now()), 200);
    return () => clearInterval(t);
  }, [startedAt, result]);

  const move = useCallback(
    (d: Dir) => {
      if (result) return;
      const n = step(maze, pos, d);
      if (!n) return;
      const t0 = startedAt ?? performance.now();
      if (startedAt === null) setStartedAt(t0);
      setPos(n);
      setMoves((m) => m + 1);
      setShownHint([]);
      if (n.x === end.x && n.y === end.y) {
        const r = { seconds: Math.max(1, Math.round((performance.now() - t0) / 1000)), moves: moves + 1, hints, optimal };
        setResult(r);
        onFinish(r);
      }
    },
    [maze, pos, startedAt, result, moves, hints, optimal, end.x, end.y, onFinish],
  );

  const keys: Record<string, Dir> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
  const seconds = result ? result.seconds : startedAt === null ? 0 : Math.max(0, Math.round((now - startedAt) / 1000));
  const hintCells = new Set<string>();
  {
    let p = pos;
    for (const d of shownHint) {
      const n = step(maze, p, d);
      if (!n) break;
      hintCells.add(`${n.x},${n.y}`);
      p = n;
    }
  }
  const size = maze.size * CELL;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-6 font-mono text-sm text-ivory-dim" aria-live="polite">
        <span data-seconds={seconds}>{seconds}s</span>
        <span data-moves={moves}>{moves} moves</span>
        {mode === "hints" && <span>{plural(hints, "hint")}</span>}
      </div>
      <div
        ref={box}
        tabIndex={0}
        role="application"
        aria-label={`${label}. Use the arrow keys to move to the flag.`}
        onKeyDown={(e) => {
          const d = keys[e.key];
          if (d) {
            e.preventDefault();
            move(d);
          }
        }}
        className="inline-block rounded-[10px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-accent"
        data-maze={maze.open.join(",")}
        data-pos={`${pos.x},${pos.y}`}
        data-finished={!!result}
      >
        <svg viewBox={`-2 -2 ${size + 4} ${size + 4}`} className="h-auto w-[min(100%,330px)]" aria-hidden="true">
          {plan.map((c, i) => (
            <rect key={i} x={c.x * CELL + 14} y={c.y * CELL + 14} width={16} height={16} rx={8} className="fill-accent" opacity={0.25} />
          ))}
          {[...hintCells].map((k) => {
            const [x, y] = k.split(",").map(Number);
            return <rect key={k} x={x! * CELL + 10} y={y! * CELL + 10} width={24} height={24} rx={12} className="fill-accent" opacity={0.45} />;
          })}
          {maze.open.map((o, i) => {
            const x = (i % maze.size) * CELL;
            const y = Math.floor(i / maze.size) * CELL;
            return (
              <g key={i} stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-ivory-dim">
                {!(o & 1) && <line x1={x} y1={y} x2={x + CELL} y2={y} />}
                {!(o & 2) && <line x1={x + CELL} y1={y} x2={x + CELL} y2={y + CELL} />}
                {!(o & 4) && <line x1={x} y1={y + CELL} x2={x + CELL} y2={y + CELL} />}
                {!(o & 8) && <line x1={x} y1={y} x2={x} y2={y + CELL} />}
              </g>
            );
          })}
          <text x={end.x * CELL + CELL / 2} y={end.y * CELL + CELL / 2 + 7} textAnchor="middle" fontSize="22" className="fill-accent">
            ⚑
          </text>
          <circle cx={pos.x * CELL + CELL / 2} cy={pos.y * CELL + CELL / 2} r={13} className="fill-ivory" />
        </svg>
      </div>
      <div className="grid w-40 grid-cols-3 gap-1" aria-label="Move">
        {([["", null], ["up", "arrow-up"], ["", null], ["left", "arrow-left"], ["down", "arrow-down"], ["right", "arrow-right"]] as const).map(([d, icon], i) =>
          d ? (
            <button key={i} type="button" aria-label={`Move ${d}`} disabled={!!result} onClick={() => move(d as Dir)} className="flex h-12 w-12 items-center justify-center rounded-full border border-line text-ivory hover:bg-ivory/[0.06] disabled:opacity-30">
              <Icon name={icon!} size={18} />
            </button>
          ) : (
            <span key={i} />
          ),
        )}
      </div>
      {mode === "hints" && !result && (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              setHints((h) => h + 1);
              setShownHint(hint(maze, pos));
              box.current?.focus();
            }}
            className="min-h-11 rounded-full border border-accent/60 px-4 text-sm text-ivory hover:bg-accent-soft"
          >
            Ask AI for a hint
          </button>
          {shownHint.length > 0 && <Says>Try: {shownHint.map((d) => DIRS[d].arrow).join(" ")}</Says>}
        </div>
      )}
      {mode === "plan" && !result && <Note>The assistant planned this route with you before you started.</Note>}
    </div>
  );
}

function Results({ rows }: { rows: [string, RoundResult | undefined][] }) {
  return (
    <table className="text-left" data-results>
      <thead>
        <tr className="text-sm text-ivory-mute">
          <th className="pr-8 font-normal"></th>
          <th className="pr-8 font-normal">Time</th>
          <th className="pr-8 font-normal">Moves</th>
          <th className="font-normal">AI help</th>
        </tr>
      </thead>
      <tbody className="font-mono text-ivory">
        {rows.map(([label, r]) => (
          <tr key={label}>
            <th className="py-1 pr-8 font-sans font-normal text-ivory-dim">{label}</th>
            <td className="pr-8">{r ? `${r.seconds}s` : "—"}</td>
            <td className="pr-8">{r ? r.moves : "—"}</td>
            <td>{r ? (r.hints ? plural(r.hints, "hint") : "none") : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* 1 — Play normally */
export function E1({ onDone }: ExhibitProps) {
  const g = useDay().g09;
  return (
    <div className="space-y-6">
      <Maze
        seed={ROUND_SEEDS[0]}
        label="Maze, round 1"
        onFinish={(r) => {
          day.set("g09", { r1: r });
          onDone();
        }}
      />
      {g?.r1 && <Says>Finished: {plural(g.r1.seconds, "second")}, {plural(g.r1.moves, "move")}. That&apos;s your baseline.</Says>}
    </div>
  );
}

/* 2 — Play with AI */
export function E2({ onDone }: ExhibitProps) {
  const g = useDay().g09;
  return (
    <div className="space-y-6">
      <Maze
        seed={ROUND_SEEDS[1]}
        mode="hints"
        label="Maze, round 2, with AI hints"
        onFinish={(r) => {
          day.set("g09", { r2: r });
          onDone();
        }}
      />
      {g?.r2 && (
        <Says>
          Finished: {plural(g.r2.seconds, "second")}, {plural(g.r2.moves, "move")}, {plural(g.r2.hints, "hint")}.
        </Says>
      )}
    </div>
  );
}

const WORD = { better: "better", similar: "about the same", worse: "worse" } as const;

/* 3 — Did it help? */
export function E3({ onDone }: ExhibitProps) {
  const g = useDay().g09;
  const [feel, setFeel] = useState<"yes" | "no" | "unsure" | null>(g?.compared ? "unsure" : null);
  if (!g?.r1 || !g?.r2) {
    return (
      <div className="space-y-4">
        <Note>There&apos;s nothing to compare yet — the results must be real.</Note>
        <p className="space-x-6">
          {!g?.r1 && (
            <Link href="/galleries/play-a-game/play-normally" className="text-accent underline underline-offset-4">
              Play round 1
            </Link>
          )}
          {!g?.r2 && (
            <Link href="/galleries/play-a-game/play-with-ai" className="text-accent underline underline-offset-4">
              Play round 2
            </Link>
          )}
        </p>
      </div>
    );
  }
  const c = compare(g.r1, g.r2);
  return (
    <div className="space-y-8">
      <Results
        rows={[
          ["Without AI", g.r1],
          ["With hints", g.r2],
        ]}
      />
      <div className="space-y-3">
        <p className="text-ivory">Did the hints help you?</p>
        <Choice
          label="Did the hints help you?"
          value={feel}
          options={[
            ["yes", "Yes"],
            ["no", "No"],
            ["unsure", "Not sure"],
          ]}
          onChange={(v) => {
            setFeel(v);
            day.set("g09", { compared: true });
            onDone();
          }}
        />
      </div>
      {feel && (
        <Says>
          The numbers: time was {WORD[c.time]}, wasted moves were {WORD[c.moves]}
          {g.r2.hints ? ` with ${plural(g.r2.hints, "hint")}` : " — and you didn't use any hints"}. A different maze and a little practice also change results, so one round isn&apos;t proof.
        </Says>
      )}
    </div>
  );
}

/* 4 — Find a better way */
export function E4({ onDone }: ExhibitProps) {
  const g = useDay().g09;
  const [method, setMethod] = useState<"plan" | "hints" | "none" | null>(g?.method ?? null);
  const [playing, setPlaying] = useState(false);
  const r3 = g?.r3;
  return (
    <div className="space-y-8">
      {!playing && (
        <>
          <Choice
            label="How should AI help this time?"
            value={method}
            options={[
              ["plan", "Plan the route with me first"],
              ["hints", "Hints when I ask"],
              ["none", "No help"],
            ]}
            onChange={setMethod}
          />
          <Go disabled={!method} onClick={() => setPlaying(true)}>
            Play round 3
          </Go>
        </>
      )}
      {playing && method && (
        <Maze
          key={method}
          seed={ROUND_SEEDS[2]}
          mode={method}
          label="Maze, round 3"
          onFinish={(r) => {
            day.set("g09", { r3: r, method });
            onDone();
          }}
        />
      )}
      {r3 && (
        <div className={cn("space-y-4", playing && "animate-rise")}>
          <Results
            rows={[
              ["Round 1 · no AI", g?.r1],
              ["Round 2 · hints", g?.r2],
              [`Round 3 · ${g?.method === "plan" ? "planned first" : g?.method === "hints" ? "hints" : "no AI"}`, r3],
            ]}
          />
          {g?.r1 && <Says>Compared with round 1, time was {WORD[compare(g.r1, r3).time]} and wasted moves were {WORD[compare(g.r1, r3).moves]}.</Says>}
        </div>
      )}
    </div>
  );
}
