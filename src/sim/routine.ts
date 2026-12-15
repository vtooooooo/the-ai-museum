/** Get Ready to Sleep — tomorrow's routine, built only from what you kept and what you allowed. */

export type ActivityId = "morning" | "workout" | "outfit" | "breakfast" | "coding" | "travel" | "cooking" | "game";
export type AccessId = "calendar" | "health" | "location" | "wardrobe" | "kitchen" | "payments";
export type ApprovalId = "schedule" | "shopping" | "code" | "meals";

export const ACTIVITIES: Record<ActivityId, { time: string; label: string; needs: AccessId[]; approval?: ApprovalId }> = {
  morning: { time: "6:00 AM", label: "Plan my morning", needs: ["calendar"], approval: "schedule" },
  workout: { time: "6:30 AM", label: "Plan my workout", needs: ["health"] },
  outfit: { time: "7:30 AM", label: "Suggest an outfit", needs: ["wardrobe", "calendar"] },
  breakfast: { time: "8:00 AM", label: "Make breakfast from what's at home", needs: ["kitchen"], approval: "meals" },
  coding: { time: "9:00 AM", label: "Help build and fix my apps", needs: [], approval: "code" },
  travel: { time: "5:30 PM", label: "Route home and groceries", needs: ["location", "payments"], approval: "shopping" },
  cooking: { time: "7:00 PM", label: "Cook with my saved skill", needs: ["kitchen"], approval: "meals" },
  game: { time: "8:30 PM", label: "Help during games", needs: [] },
};

export const ACCESS: Record<AccessId, string> = {
  calendar: "My schedule",
  health: "My workouts",
  location: "My location",
  wardrobe: "My wardrobe",
  kitchen: "My kitchen and diet",
  payments: "Paying for things",
};

export const APPROVALS: Record<ApprovalId, string> = {
  schedule: "Changing my schedule",
  shopping: "Buying groceries",
  code: "Changing app code",
  meals: "Choosing meals",
};

export interface RoutineSettings {
  keep: Partial<Record<ActivityId, boolean>>;
  access: Partial<Record<AccessId, boolean>>;
  approval: Partial<Record<ApprovalId, boolean>>;
  /** Saved things you asked to forget. */
  forget: string[];
}

export interface RoutineFacts {
  wake: string;
  workStart: string;
  workoutMinutes: number;
  diet: string[];
  skillName?: string;
  gameMethod?: "plan" | "hints" | "none";
}

export interface RoutineLine {
  id: ActivityId;
  time: string;
  text: string;
  mode: "ai" | "approve" | "you";
}

export function buildRoutine(s: RoutineSettings, f: RoutineFacts): RoutineLine[] {
  const lines: RoutineLine[] = [];
  for (const id of Object.keys(ACTIVITIES) as ActivityId[]) {
    const a = ACTIVITIES[id];
    if (s.keep[id] === false) {
      lines.push({ id, time: a.time, text: `${a.label}: you'll do it yourself.`, mode: "you" });
      continue;
    }
    const blocked = a.needs.filter((n) => s.access[n] === false);
    if (blocked.length) {
      lines.push({ id, time: a.time, text: `${a.label}: you'll do it yourself — AI can't see ${blocked.map((b) => ACCESS[b].toLowerCase()).join(" or ")}.`, mode: "you" });
      continue;
    }
    const approve = a.approval && s.approval[a.approval] !== false;
    const detail = describe(id, s, f);
    lines.push({ id, time: a.time, text: `${detail}${approve ? " — waits for your OK." : "."}`, mode: approve ? "approve" : "ai" });
  }
  return lines;
}

function describe(id: ActivityId, s: RoutineSettings, f: RoutineFacts): string {
  const diet = s.forget.includes("diet") || f.diet.length === 0 ? "" : ` (${f.diet.join(", ")})`;
  switch (id) {
    case "morning":
      return `AI plans your morning: wake ${s.forget.includes("habits") ? "on time" : `at ${f.wake}`}, work at ${f.workStart}`;
    case "workout":
      return `AI plans a ${f.workoutMinutes}-minute workout`;
    case "outfit":
      return s.forget.includes("wardrobe") ? "AI suggests an outfit — after you show it your clothes again" : "AI picks an outfit from your wardrobe for the weather";
    case "breakfast":
      return `AI makes a breakfast plan from your kitchen${diet}`;
    case "coding":
      return "AI helps with your task app — with the saved project instructions and the automatic check";
    case "travel":
      return "AI checks live traffic, picks your route and orders missing groceries";
    case "cooking":
      return s.forget.includes("skill") || !f.skillName ? `AI suggests dinner${diet}` : `AI cooks with your “${f.skillName}” skill${diet}`;
    case "game":
      return f.gameMethod === "plan" ? "AI helps you plan before you play" : f.gameMethod === "none" ? "No AI during games" : "AI gives hints when you ask";
  }
}
