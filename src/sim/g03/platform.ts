/** g03-e3 Build the Platform — three layers, twelve components, three moments. */

export type Layer = "primitives" | "infrastructure" | "controls";

export const LAYERS: Record<Layer, { name: string; purpose: string; moment: string; momentTest: string; failure: string }> = {
  primitives: {
    name: "Primitives",
    purpose: "Build",
    moment: "Launch day",
    momentTest: "The portal answers its first technician.",
    failure: "Without its building blocks, the portal can't send messages, call tools, read files or connect.",
  },
  infrastructure: {
    name: "Infrastructure",
    purpose: "Scale",
    moment: "Demand ×10",
    momentTest: "Ten times the traffic arrives on Monday morning.",
    failure: "Spikes drop requests and long jobs die halfway — the load has nowhere to go.",
  },
  controls: {
    name: "Controls",
    purpose: "Run",
    moment: "Sarah's audit",
    momentTest: "Sarah asks who uses what, how well it works, and who can see which data.",
    failure: "No one can show usage, quality or access boundaries — the audit fails.",
  },
};

export const LAYER_ORDER: Layer[] = ["primitives", "infrastructure", "controls"];

export interface Component {
  id: string;
  name: string;
  layer: Layer;
  note: string;
}

/** Layer membership follows the course's three-layer table. Display order is a fixed shuffle. */
export const COMPONENTS: Component[] = [
  { id: "queues", name: "Queues", layer: "infrastructure", note: "Absorb spikes so requests wait instead of failing." },
  { id: "messages", name: "Messages API", layer: "primitives", note: "The basic request–response building block." },
  { id: "dashboards", name: "Dashboards", layer: "controls", note: "Show usage and activity at a glance." },
  { id: "tools", name: "Tools", layer: "primitives", note: "Let the model call functions in your systems." },
  { id: "memory", name: "Memory", layer: "infrastructure", note: "Keeps useful information across long-running work." },
  { id: "workspaces", name: "Workspaces", layer: "controls", note: "Separate teams, keys and permissions." },
  { id: "files", name: "Files", layer: "primitives", note: "Upload and reference documents." },
  { id: "retries", name: "Retries", layer: "infrastructure", note: "Recover from transient failures automatically." },
  { id: "websearch", name: "Web search", layer: "primitives", note: "Bring in current information." },
  { id: "evaluations", name: "Evaluations", layer: "controls", note: "Measure output quality against criteria." },
  { id: "managed", name: "Managed agents", layer: "infrastructure", note: "Hosted execution for long-running tasks." },
  { id: "mcp", name: "MCP", layer: "primitives", note: "A standard way to connect external systems." },
];

export type Placement = Readonly<Record<string, Layer | undefined>>;

export function layerStatus(placement: Placement, layer: Layer) {
  const belongs = COMPONENTS.filter((c) => c.layer === layer);
  const placedHere = COMPONENTS.filter((c) => placement[c.id] === layer);
  const correct = placedHere.filter((c) => c.layer === layer).length;
  const wrong = placedHere.length - correct;
  return { needed: belongs.length, correct, wrong, complete: correct === belongs.length && wrong === 0 };
}

export function momentPasses(placement: Placement, layer: Layer): boolean {
  // Each moment needs its own layer — and everything beneath it — sound.
  const idx = LAYER_ORDER.indexOf(layer);
  return LAYER_ORDER.slice(0, idx + 1).every((l) => layerStatus(placement, l).complete);
}

export function allPlacedCorrectly(placement: Placement): boolean {
  return COMPONENTS.every((c) => placement[c.id] === c.layer);
}

export function isPlatformComplete(placement: Placement, momentsRun: readonly Layer[]): boolean {
  return allPlacedCorrectly(placement) && LAYER_ORDER.every((l) => momentsRun.includes(l));
}
