/** g04-e2 The Tool Cabinet — four slots, six tools, five jobs. */

export type CabinetTool = "search" | "fetch" | "code" | "bash" | "memory" | "orders";

export const CABINET: Record<CabinetTool, { name: string; kind: "built-in" | "custom"; does: string }> = {
  search: { name: "Web search", kind: "built-in", does: "Finds current information across the web." },
  fetch: { name: "Web fetch", kind: "built-in", does: "Reads the full content of a specific web page." },
  code: { name: "Code execution", kind: "built-in", does: "Runs code in a sandbox to calculate and analyse data." },
  bash: { name: "Bash", kind: "built-in", does: "Runs shell commands: scripts, files, system tasks." },
  memory: { name: "Memory", kind: "built-in", does: "Stores and recalls information across sessions." },
  orders: { name: "Orders lookup", kind: "custom", does: "A predefined function Nova wrote to query its order database." },
};

export const CABINET_ORDER: CabinetTool[] = ["search", "fetch", "code", "bash", "memory", "orders"];

export const SLOTS = 4;

export interface CabinetJob {
  id: string;
  title: string;
  limitation: string;
  solvedBy: CabinetTool[];
}

export const CABINET_JOBS: CabinetJob[] = [
  { id: "news", title: "Find this week's news about steel prices", limitation: "Atlas's knowledge stops at its training cut-off.", solvedBy: ["search"] },
  { id: "terms", title: "Read the supplier terms page Maya linked", limitation: "Atlas can't open a web page on its own.", solvedBy: ["fetch"] },
  { id: "defects", title: "Calculate the defect rate from a 9,000-row CSV", limitation: "Predicting digits is not the same as doing arithmetic.", solvedBy: ["code", "bash"] },
  { id: "logs", title: "Rename and archive 300 machine log files", limitation: "Atlas can't touch files without a way to run commands.", solvedBy: ["bash"] },
  { id: "prefs", title: "Remember that Maya wants reports on Mondays", limitation: "Each new conversation starts from nothing.", solvedBy: ["memory"] },
];

export function solvable(job: CabinetJob, loadout: readonly CabinetTool[]): boolean {
  return job.solvedBy.some((t) => loadout.includes(t));
}

export function judgeCabinet(loadout: readonly CabinetTool[]) {
  const results = CABINET_JOBS.map((j) => ({ id: j.id, ok: solvable(j, loadout) }));
  const solved = results.filter((r) => r.ok).length;
  // A tool is redundant if every job it could solve is also solved by another tool in the loadout.
  const unused = loadout.filter((t) => CABINET_JOBS.filter((j) => j.solvedBy.includes(t)).every((j) => j.solvedBy.some((o) => o !== t && loadout.includes(o))));
  return { results, solved, total: CABINET_JOBS.length, passed: solved === CABINET_JOBS.length && loadout.length <= SLOTS, unused };
}

export function toggleTool(loadout: readonly CabinetTool[], t: CabinetTool): CabinetTool[] {
  if (loadout.includes(t)) return loadout.filter((x) => x !== t);
  if (loadout.length >= SLOTS) return [...loadout];
  return [...loadout, t];
}
