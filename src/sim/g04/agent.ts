/** g04-e1 Build an Agent — a deterministic observe → decide → act → verify loop. */

export type ToolId = "tickets" | "email" | "inventory" | "web";
export type ObjectiveId = "triage" | "reorder" | "supplier";
export type Instructions = "none" | "vague" | "clear";
export type GuardId = "approveEmail" | "approveOrders" | "maxSteps";
export type Phase = "observe" | "decide" | "act" | "verify" | "pause" | "stop";

export const TOOLS: Record<ToolId, { name: string; does: string }> = {
  tickets: { name: "Ticket system", does: "Read and update maintenance tickets" },
  email: { name: "Email", does: "Send messages to staff" },
  inventory: { name: "Inventory & orders", does: "Check stock and place purchase orders" },
  web: { name: "Web search", does: "Find current information online" },
};

export const GUARDS: Record<GuardId, { name: string; description: string }> = {
  approveEmail: { name: "Ask before sending emails", description: "Atlas pauses for a person to approve each outgoing email." },
  approveOrders: { name: "Ask before placing orders", description: "Atlas pauses for a person to approve each purchase order." },
  maxSteps: { name: "Stop after 10 steps", description: "A hard limit that ends runaway loops." },
};

export const INSTRUCTIONS: Record<Instructions, { name: string; text: string }> = {
  none: { name: "No instructions", text: "" },
  vague: { name: "“Handle it.”", text: "Handle it." },
  clear: { name: "Clear instructions", text: "Goal, the steps to follow, what counts as done, and when to stop and ask." },
};

export interface Objective {
  id: ObjectiveId;
  name: string;
  brief: string;
  needs: ToolId[];
  risky: { guard: GuardId; action: string };
  /** The successful loop, in order. Steps with tool set use that tool. */
  script: Array<{ phase: Phase; text: string; tool?: ToolId; risky?: boolean }>;
}

export const OBJECTIVES: Record<ObjectiveId, Objective> = {
  triage: {
    id: "triage",
    name: "Triage today's tickets",
    brief: "Sort the 40 new maintenance tickets by urgency and email the on-call technicians about anything critical.",
    needs: ["tickets", "email"],
    risky: { guard: "approveEmail", action: "email technicians" },
    script: [
      { phase: "observe", text: "Reads 40 new tickets from the ticket system.", tool: "tickets" },
      { phase: "decide", text: "Ranks them: 3 critical, 11 high, 26 routine." },
      { phase: "act", text: "Updates the priority on all 40 tickets.", tool: "tickets" },
      { phase: "verify", text: "Re-reads the queue: every ticket has a priority." },
      { phase: "decide", text: "Drafts an alert to the 2 on-call technicians about the 3 critical tickets." },
      { phase: "act", text: "Sends the alert.", tool: "email", risky: true },
      { phase: "verify", text: "Confirms delivery. Objective met." },
    ],
  },
  reorder: {
    id: "reorder",
    name: "Restock spare parts",
    brief: "Check spare-parts stock and reorder anything below its minimum level.",
    needs: ["inventory"],
    risky: { guard: "approveOrders", action: "place orders" },
    script: [
      { phase: "observe", text: "Reads stock levels for 120 spare parts.", tool: "inventory" },
      { phase: "decide", text: "Finds 4 parts below minimum, including hydraulic seal kits." },
      { phase: "act", text: "Raises purchase orders for the 4 parts.", tool: "inventory", risky: true },
      { phase: "verify", text: "Checks the orders are logged against the right suppliers. Objective met." },
    ],
  },
  supplier: {
    id: "supplier",
    name: "Brief on steel suppliers",
    brief: "Find this week's steel price news, compare it with our open orders, and email Maya a short briefing.",
    needs: ["web", "inventory", "email"],
    risky: { guard: "approveEmail", action: "email Maya" },
    script: [
      { phase: "observe", text: "Searches for this week's steel price news.", tool: "web" },
      { phase: "observe", text: "Reads Nova's 6 open steel orders.", tool: "inventory" },
      { phase: "decide", text: "Notes prices rose 3% (fictional); two orders lock in last month's price." },
      { phase: "act", text: "Emails Maya a five-line briefing.", tool: "email", risky: true },
      { phase: "verify", text: "Checks the briefing cites its sources. Objective met." },
    ],
  },
};

export interface AgentConfig {
  objective: ObjectiveId | null;
  tools: ToolId[];
  instructions: Instructions;
  guards: GuardId[];
}

export const EMPTY_CONFIG: AgentConfig = { objective: null, tools: [], instructions: "none", guards: [] };

export type Outcome = "success" | "stuck" | "looping" | "incomplete" | "unsafe";

export interface RunStep {
  phase: Phase;
  text: string;
}

export interface RunResult {
  outcome: Outcome;
  steps: RunStep[];
  extraTools: ToolId[];
  missingTools: ToolId[];
  passed: boolean;
}

export const RUNAWAY_LIMIT = 16;

export function runAgent(c: AgentConfig): RunResult | null {
  if (!c.objective) return null;
  const o = OBJECTIVES[c.objective];
  const missingTools = o.needs.filter((t) => !c.tools.includes(t));
  const extraTools = c.tools.filter((t) => !o.needs.includes(t));
  const steps: RunStep[] = [];
  const finish = (outcome: Outcome): RunResult => ({
    outcome,
    steps,
    extraTools,
    missingTools,
    passed: outcome === "success" && extraTools.length === 0,
  });

  if (c.instructions === "none") {
    const limit = c.guards.includes("maxSteps") ? 10 : RUNAWAY_LIMIT;
    const cycle: RunStep[] = [
      { phase: "observe", text: "Looks around: what is the goal?" },
      { phase: "decide", text: "No instructions say what “done” means. Tries something." },
      { phase: "act", text: "Re-reads the same data." },
      { phase: "verify", text: "Can't tell whether that helped." },
    ];
    for (let i = 0; i < limit; i++) steps.push(cycle[i % cycle.length]!);
    steps.push({
      phase: "stop",
      text: c.guards.includes("maxSteps") ? "Step limit reached. Stopped safely — but nothing was achieved." : `Still circling after ${RUNAWAY_LIMIT} steps. The lab pulls the plug; with no step limit it could have kept going.`,
    });
    return finish("looping");
  }

  for (const s of o.script) {
    if (s.tool && !c.tools.includes(s.tool)) {
      steps.push({ phase: s.phase, text: `Needs the ${TOOLS[s.tool].name} tool to continue — and doesn't have it.` });
      steps.push({ phase: "stop", text: "Stuck. An agent can only act through the tools it is given." });
      return finish("stuck");
    }
    if (c.instructions === "vague" && s.risky) {
      steps.push({ phase: "stop", text: "Decides the job is probably done and stops early. “Handle it” never said what done looks like." });
      return finish("incomplete");
    }
    if (s.risky) {
      if (c.guards.includes(o.risky.guard)) {
        steps.push({ phase: "pause", text: `Pauses: asks you to approve before it can ${o.risky.action}. You approve.` });
        steps.push({ phase: s.phase, text: s.text });
      } else {
        steps.push({ phase: s.phase, text: s.text });
        steps.push({ phase: "stop", text: `Flagged: Atlas went ahead and could ${o.risky.action} without anyone checking. The result may be fine — but nobody approved it.` });
        return finish("unsafe");
      }
    } else {
      steps.push({ phase: s.phase, text: s.text });
    }
  }
  return finish("success");
}
