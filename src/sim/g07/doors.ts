/**
 * g07-e3 Three Doors — Tools (model-controlled), Resources (app-controlled), Prompts (user-controlled).
 */

export type Door = "tools" | "resources" | "prompts";

export const DOORS: Record<Door, { name: string; who: string; detail: string }> = {
  tools: { name: "Tools", who: "Model-controlled", detail: "Claude decides when to call them." },
  resources: { name: "Resources", who: "App-controlled", detail: "The application decides what data to fetch and include." },
  prompts: { name: "Prompts", who: "User-controlled", detail: "A person chooses a ready-made workflow." },
};

export interface Scenario {
  id: string;
  text: string;
  door: Door;
  why: string;
}

export const SCENARIOS: Scenario[] = [
  { id: "stock", text: "While answering, Claude checks live stock levels", door: "tools", why: "Claude decides mid-answer that it needs live data and calls an action." },
  { id: "ticket", text: "Claude opens a maintenance ticket after Maya confirms", door: "tools", why: "An action Claude invokes — the model chooses to call it." },
  { id: "convert", text: "Claude converts a part price to euros at today's rate", door: "tools", why: "A computation the model calls when it needs it." },
  { id: "mention", text: "The app lists handbook documents so Maya can @-mention one", door: "resources", why: "The app reads a list of documents and offers them — app-controlled data." },
  { id: "manual", text: "The machine manual for the selected line is added to the conversation", door: "resources", why: "The app fetches docs://manuals/{line} — a templated resource — and injects it." },
  { id: "report", text: "The dashboard loads the shift report as JSON", door: "resources", why: "Read-only data the application fetches." },
  { id: "weekly", text: "Maya picks “Weekly safety report” from a slash-command menu", door: "prompts", why: "A person chooses a prepared workflow." },
  { id: "incident", text: "A team-approved “Summarise incident for {machine}” template", door: "prompts", why: "A reusable, parameterised prompt that users invoke." },
];

export function judgeDoors(assignment: Readonly<Record<string, string | undefined>>) {
  const results = SCENARIOS.map((s) => ({ id: s.id, placed: !!assignment[s.id], correct: assignment[s.id] === s.door }));
  return {
    results,
    allPlaced: results.every((r) => r.placed),
    allCorrect: results.every((r) => r.correct),
    correctCount: results.filter((r) => r.correct).length,
  };
}
