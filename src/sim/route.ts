/** Travel Back Home — a small road network, simulated live data and shortest-path routing. */
import { hasAny } from "./text";

export type NodeId = "work" | "bridge" | "centre" | "market" | "park" | "riverside" | "home";

export const NODES: Record<NodeId, { label: string; x: number; y: number }> = {
  work: { label: "Work", x: 60, y: 200 },
  bridge: { label: "Bridge", x: 240, y: 70 },
  centre: { label: "City centre", x: 200, y: 200 },
  market: { label: "Market", x: 290, y: 270 },
  park: { label: "Park", x: 360, y: 190 },
  riverside: { label: "Riverside", x: 230, y: 340 },
  home: { label: "Home", x: 470, y: 200 },
};

export interface Edge {
  id: string;
  a: NodeId;
  b: NodeId;
  minutes: number;
  road: string;
}

export const EDGES: Edge[] = [
  { id: "work-bridge", a: "work", b: "bridge", minutes: 10, road: "Highway" },
  { id: "bridge-home", a: "bridge", b: "home", minutes: 10, road: "Highway" },
  { id: "work-centre", a: "work", b: "centre", minutes: 10, road: "Main Street" },
  { id: "centre-park", a: "centre", b: "park", minutes: 10, road: "Park Road" },
  { id: "park-home", a: "park", b: "home", minutes: 8, road: "Park Road" },
  { id: "centre-market", a: "centre", b: "market", minutes: 6, road: "Market Lane" },
  { id: "market-park", a: "market", b: "park", minutes: 7, road: "Market Lane" },
  { id: "work-riverside", a: "work", b: "riverside", minutes: 12, road: "River Road" },
  { id: "riverside-home", a: "riverside", b: "home", minutes: 13, road: "River Road" },
  { id: "riverside-market", a: "riverside", b: "market", minutes: 6, road: "Quay Street" },
];

export type RouteId = "highway" | "city" | "river";
export const ROUTES: Record<RouteId, { name: string; nodes: NodeId[] }> = {
  highway: { name: "Highway", nodes: ["work", "bridge", "home"] },
  city: { name: "Through the city", nodes: ["work", "centre", "park", "home"] },
  river: { name: "River Road", nodes: ["work", "riverside", "home"] },
};

export interface Conditions {
  /** Live traffic from the maps service. */
  traffic: boolean;
  /** Rain from the weather service. */
  rain: boolean;
  /** Edges closed by an incident. */
  closed: string[];
}

export const NO_DATA: Conditions = { traffic: false, rain: false, closed: [] };

/** Simulated live data: a jam on the highway; rain slows the river road. */
export const TRAFFIC_DELAY: Record<string, number> = { "work-bridge": 10, "bridge-home": 8 };
export const RAIN_DELAY: Record<string, number> = { "work-riverside": 4, "riverside-home": 4 };

export function edgeMinutes(e: Edge, c: Conditions): number {
  if (c.closed.includes(e.id)) return Infinity;
  return e.minutes + (c.traffic ? (TRAFFIC_DELAY[e.id] ?? 0) : 0) + (c.rain ? (RAIN_DELAY[e.id] ?? 0) : 0);
}

function edgeBetween(a: NodeId, b: NodeId): Edge | undefined {
  return EDGES.find((e) => (e.a === a && e.b === b) || (e.a === b && e.b === a));
}

export function pathMinutes(nodes: NodeId[], c: Conditions): number {
  let t = 0;
  for (let i = 1; i < nodes.length; i++) t += edgeMinutes(edgeBetween(nodes[i - 1]!, nodes[i]!)!, c);
  return t;
}

export function pathEdges(nodes: NodeId[]): string[] {
  return nodes.slice(1).map((n, i) => edgeBetween(nodes[i]!, n)!.id);
}

export function rankRoutes(c: Conditions): { id: RouteId; minutes: number }[] {
  return (Object.keys(ROUTES) as RouteId[]).map((id) => ({ id, minutes: pathMinutes(ROUTES[id].nodes, c) })).sort((a, b) => a.minutes - b.minutes);
}

/** Dijkstra over the little network. */
export function shortestPath(from: NodeId, to: NodeId, c: Conditions): { nodes: NodeId[]; minutes: number } | null {
  const dist = new Map<NodeId, number>();
  const prev = new Map<NodeId, NodeId>();
  const todo = new Set<NodeId>(Object.keys(NODES) as NodeId[]);
  for (const n of todo) dist.set(n, Infinity);
  dist.set(from, 0);
  while (todo.size) {
    let u: NodeId | null = null;
    for (const n of todo) if (u === null || dist.get(n)! < dist.get(u)!) u = n;
    if (u === null || dist.get(u) === Infinity) break;
    todo.delete(u);
    if (u === to) break;
    for (const e of EDGES) {
      const v = e.a === u ? e.b : e.b === u ? e.a : null;
      if (!v || !todo.has(v)) continue;
      const alt = dist.get(u)! + edgeMinutes(e, c);
      if (alt < dist.get(v)!) {
        dist.set(v, alt);
        prev.set(v, u);
      }
    }
  }
  if (dist.get(to) === Infinity) return null;
  const nodes: NodeId[] = [to];
  while (nodes[0] !== from) nodes.unshift(prev.get(nodes[0]!)!);
  return { nodes, minutes: dist.get(to)! };
}

/** Home via a stop (e.g. the market). */
export function viaStop(stop: NodeId, c: Conditions): { nodes: NodeId[]; minutes: number } | null {
  const a = shortestPath("work", stop, c);
  const b = shortestPath(stop, "home", c);
  if (!a || !b) return null;
  return { nodes: [...a.nodes, ...b.nodes.slice(1)], minutes: a.minutes + b.minutes };
}

/** The incident in "Change of plans": it closes the busiest part of the chosen route. */
export function incidentOn(nodes: NodeId[]): string {
  const edges = pathEdges(nodes);
  return edges[Math.min(1, edges.length - 1)]!;
}

export function edgeById(id: string): Edge {
  return EDGES.find((e) => e.id === id)!;
}

export function isRouteQuestion(text: string): boolean {
  return hasAny(text, ["home", "route", "way", "fastest", "quickest", "traffic", "drive", "get back", "journey", "directions", "commute"]);
}
