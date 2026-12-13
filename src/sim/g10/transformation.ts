/**
 * g10-e4 The Transformation Challenge — five decision rounds; effects are fixed, outcomes deterministic.
 */

export type Metric = "value" | "trust" | "adoption" | "risk";
export type Dashboard = Record<Metric, number>;

export const START: Dashboard = { value: 20, trust: 40, adoption: 10, risk: 30 };

export interface Option {
  id: string;
  label: string;
  effect: Partial<Dashboard>;
  consequence: string;
}

export interface Round {
  id: string;
  title: string;
  gallery: string;
  prompt: string;
  options: Option[];
  lesson: string;
}

export const ROUNDS: Round[] = [
  {
    id: "usecase",
    title: "Choose where to start",
    gallery: "The Delivery Studio",
    prompt: "Sarah can fund one serious start. Which use case?",
    options: [
      { id: "modernise", label: "Modernise the inventory system with the 16 developers who own it", effect: { value: 15, adoption: 10 }, consequence: "Structural, measurable, owned. Early results are concrete." },
      { id: "chatbot", label: "A company-wide chatbot that answers anything", effect: { adoption: 10, risk: 10, trust: -5 }, consequence: "Lots of curiosity, no measurable outcome, and questions about what data it can see." },
      { id: "autocomplete", label: "Email autocomplete for everyone", effect: { value: 3, adoption: 5 }, consequence: "Pleasant, marginal and impossible to prove." },
    ],
    lesson: "Qualify use cases on volume, complexity, measurability and readiness; prefer structural gains.",
  },
  {
    id: "capabilities",
    title: "Equip Atlas",
    gallery: "The Agent Laboratory · The Connection Hub · The Skills Library",
    prompt: "How should Atlas reach the inventory system and Nova's procedures?",
    options: [
      { id: "scoped", label: "Connect via MCP with read-only tools first, and package the procedures as Skills", effect: { value: 15, trust: 10, risk: -5 }, consequence: "Atlas sees what it needs, works consistently, and can't change what it shouldn't." },
      { id: "admin", label: "Give Atlas admin access to every system", effect: { value: 10, risk: 25, trust: -10 }, consequence: "Fast — until it updates 3,000 stock records it was only meant to read." },
      { id: "copy", label: "No connections — staff paste data into chat", effect: { value: 2, adoption: -5 }, consequence: "Safe-ish, slow, and people give up." },
    ],
    lesson: "Give agents exactly the tools, connections and reusable expertise the task needs.",
  },
  {
    id: "governance",
    title: "Set the guardrails",
    gallery: "Mission Control · The Future Enterprise",
    prompt: "Atlas will soon run overnight. What governs it?",
    options: [
      { id: "enforced", label: "SSO + SCIM, role permissions, hooks that block destructive commands, review before merge", effect: { trust: 20, risk: -15, adoption: 5 }, consequence: "Controls that can't be talked out of — and people trust it more for that." },
      { id: "polite", label: "A line in CLAUDE.md: “please be careful”", effect: { trust: 2, risk: 5 }, consequence: "An instruction, not an enforcement. It's usually followed. Usually." },
      { id: "lockdown", label: "Manual approval for every single action", effect: { risk: -10, adoption: -15, value: -5 }, consequence: "Nothing goes wrong because almost nothing happens." },
    ],
    lesson: "Instructions guide; hooks and permissions enforce. Autonomy needs enforceable controls.",
  },
  {
    id: "evidence",
    title: "Review the evidence",
    gallery: "Mission Control · The Delivery Studio",
    prompt: "The pilot report says “+70% productivity”. What do you do?",
    options: [
      { id: "verify", label: "Check baselines, measured vs assumed figures, test results and an independent review", effect: { trust: 15, value: 5, adoption: 5 }, consequence: "The verified figure is +28% — smaller, real, and defensible to the board." },
      { id: "announce", label: "Announce +70% to the board today", effect: { trust: -15, risk: 10 }, consequence: "Applause now; awkward questions when finance can't reproduce it." },
      { id: "cancel", label: "Cancel everything — the numbers can't be trusted", effect: { value: -15, adoption: -10 }, consequence: "Real gains are thrown away with the inflated claim." },
    ],
    lesson: "Assumptions aren't evidence. More autonomy and bigger claims need stronger verification.",
  },
  {
    id: "scale",
    title: "Scale what works",
    gallery: "The Future Enterprise",
    prompt: "It works for one team. What next?",
    options: [
      { id: "coe", label: "Create a Center of Excellence: champions network, shared Skills library, measured expansion to three more teams", effect: { adoption: 25, value: 15, trust: 5 }, consequence: "Successes are replicated deliberately; gaps between departments get attention." },
      { id: "mandate", label: "Mandate AI for all 2,000 staff next Monday", effect: { adoption: 10, trust: -15, risk: 10 }, consequence: "Usage spikes, then sinks into the J-curve without support." },
      { id: "stay", label: "Keep it in the one team", effect: { value: 2 }, consequence: "A pocket of excellence the rest of Nova never sees." },
    ],
    lesson: "Sustainable adoption is organisational: champions, shared know-how and a CoE that keeps improving.",
  },
];

const clamp = (n: number) => Math.max(0, Math.min(100, n));

export function apply(d: Dashboard, o: Option): Dashboard {
  return {
    value: clamp(d.value + (o.effect.value ?? 0)),
    trust: clamp(d.trust + (o.effect.trust ?? 0)),
    adoption: clamp(d.adoption + (o.effect.adoption ?? 0)),
    risk: clamp(d.risk + (o.effect.risk ?? 0)),
  };
}

/** choices[i] is the option id chosen in round i. Unknown ids throw. */
export function play(choices: readonly string[]): Dashboard {
  return choices.reduce((d, id, i) => {
    const round = ROUNDS[i];
    const opt = round?.options.find((o) => o.id === id);
    if (!opt) throw new Error(`Invalid choice "${id}" for round ${i + 1}`);
    return apply(d, opt);
  }, START);
}

export type Ending = "transformed" | "promising" | "stalled";

export function ending(d: Dashboard): Ending {
  if (d.value >= 70 && d.trust >= 70 && d.adoption >= 50 && d.risk <= 25) return "transformed";
  if (d.value >= 45 && d.risk <= 50 && d.trust >= 40) return "promising";
  return "stalled";
}

export const ENDINGS: Record<Ending, { title: string; story: string }> = {
  transformed: {
    title: "Nova changed how it works",
    story:
      "A year on, four teams delegate whole workflows to Atlas inside enforced guardrails. A Center of Excellence spreads what works, champions coach newcomers, and Sarah's board sees verified results. Atlas didn't transform Nova — Nova's people did, with Atlas as a well-governed tool.",
  },
  promising: {
    title: "Promising, but not yet a transformation",
    story:
      "There are real wins, but they rest on a few people and some shaky foundations. With stronger evidence, governance or a way to spread success, Nova could get there. Replay and see which decision held you back.",
  },
  stalled: {
    title: "The pilot stalled",
    story:
      "Licences were bought, curiosity flared, and then the familiar story: unclear value, eroding trust or risks nobody had planned for. The technology wasn't the problem. Replay — the lessons from every gallery are in the choices.",
  },
};
