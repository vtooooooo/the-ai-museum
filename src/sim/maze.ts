/** Play a Game — small mazes that are generated from a seed, so every visitor gets the same, fair puzzles. */
import { seeded } from "./text";

export type Dir = "up" | "down" | "left" | "right";
export const DIRS: Record<Dir, { dx: number; dy: number; bit: number; opposite: Dir; arrow: string }> = {
  up: { dx: 0, dy: -1, bit: 1, opposite: "down", arrow: "↑" },
  right: { dx: 1, dy: 0, bit: 2, opposite: "left", arrow: "→" },
  down: { dx: 0, dy: 1, bit: 4, opposite: "up", arrow: "↓" },
  left: { dx: -1, dy: 0, bit: 8, opposite: "right", arrow: "←" },
};

export interface Maze {
  size: number;
  /** For each cell, a bitmask of open sides (up 1, right 2, down 4, left 8). */
  open: number[];
}

export interface Pos {
  x: number;
  y: number;
}

/** Seeds for rounds 1–3, chosen so each shortest path is a similar length. */
export const ROUND_SEEDS = [37, 58, 60] as const;
export const SIZE = 7;

export function makeMaze(seed: number, size = SIZE): Maze {
  const rand = seeded(seed);
  const open = new Array<number>(size * size).fill(0);
  const seen = new Array<boolean>(size * size).fill(false);
  const stack: Pos[] = [{ x: 0, y: 0 }];
  seen[0] = true;
  while (stack.length) {
    const cur = stack[stack.length - 1]!;
    const options = (Object.keys(DIRS) as Dir[]).filter((d) => {
      const nx = cur.x + DIRS[d].dx;
      const ny = cur.y + DIRS[d].dy;
      return nx >= 0 && ny >= 0 && nx < size && ny < size && !seen[ny * size + nx];
    });
    if (!options.length) {
      stack.pop();
      continue;
    }
    const d = options[Math.floor(rand() * options.length)]!;
    const n = { x: cur.x + DIRS[d].dx, y: cur.y + DIRS[d].dy };
    open[cur.y * size + cur.x]! |= DIRS[d].bit;
    open[n.y * size + n.x]! |= DIRS[DIRS[d].opposite].bit;
    seen[n.y * size + n.x] = true;
    stack.push(n);
  }
  return { size, open };
}

export const START: Pos = { x: 0, y: 0 };
export const goal = (m: Maze): Pos => ({ x: m.size - 1, y: m.size - 1 });

export function canMove(m: Maze, p: Pos, d: Dir): boolean {
  return ((m.open[p.y * m.size + p.x] ?? 0) & DIRS[d].bit) !== 0;
}

export function step(m: Maze, p: Pos, d: Dir): Pos | null {
  return canMove(m, p, d) ? { x: p.x + DIRS[d].dx, y: p.y + DIRS[d].dy } : null;
}

/** Shortest route from a position to the exit (breadth-first search). */
export function solve(m: Maze, from: Pos): Dir[] {
  const key = (p: Pos) => p.y * m.size + p.x;
  const prev = new Map<number, { from: number; dir: Dir }>();
  const q: Pos[] = [from];
  const seen = new Set([key(from)]);
  const end = key(goal(m));
  while (q.length) {
    const p = q.shift()!;
    if (key(p) === end) break;
    for (const d of Object.keys(DIRS) as Dir[]) {
      const n = step(m, p, d);
      if (n && !seen.has(key(n))) {
        seen.add(key(n));
        prev.set(key(n), { from: key(p), dir: d });
        q.push(n);
      }
    }
  }
  const dirs: Dir[] = [];
  let k = end;
  while (k !== key(from)) {
    const e = prev.get(k);
    if (!e) return [];
    dirs.unshift(e.dir);
    k = e.from;
  }
  return dirs;
}

/** A hint for where you are now: the next few moves of the shortest route. */
export function hint(m: Maze, p: Pos, moves = 3): Dir[] {
  return solve(m, p).slice(0, moves);
}

/** The cells of the full route from a position — used when the assistant plans ahead. */
export function routeCells(m: Maze, from: Pos): Pos[] {
  const out: Pos[] = [from];
  let p = from;
  for (const d of solve(m, from)) {
    p = step(m, p, d)!;
    out.push(p);
  }
  return out;
}

export interface RoundResult {
  seconds: number;
  moves: number;
  hints: number;
  optimal: number;
}

export type Verdict = "better" | "similar" | "worse";

/** Compare two rounds honestly: small differences count as "similar". */
export function compare(a: RoundResult, b: RoundResult): { time: Verdict; moves: Verdict } {
  const v = (x: number, y: number, slack: number): Verdict => (y < x - slack ? "better" : y > x + slack ? "worse" : "similar");
  return { time: v(a.seconds, b.seconds, Math.max(2, a.seconds * 0.1)), moves: v(a.moves - a.optimal, b.moves - b.optimal, 2) };
}
