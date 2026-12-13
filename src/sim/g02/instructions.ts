/** g02-e2 The Instruction Studio — ingredients of a good brief and the draft they produce. */

export type Ingredient = "goal" | "context" | "constraints" | "example" | "success";

export const ORDER: Ingredient[] = ["goal", "context", "constraints", "example", "success"];

export const VAGUE_REQUEST = "Write something about the safety meeting.";

export const INGREDIENTS: Record<Ingredient, { name: string; text: string; fixes: string }> = {
  goal: {
    name: "Goal",
    text: "Remind Line 3 technicians to attend Thursday's safety briefing.",
    fixes: "Purpose is clear",
  },
  context: {
    name: "Context",
    text: "Thursday 9:00, Training Room B. It covers the new sensor lockout procedure before next week's upgrade. Attendance is required.",
    fixes: "Uses the real facts",
  },
  constraints: {
    name: "Constraints",
    text: "Under 80 words. Plain language — no jargon. Friendly but firm.",
    fixes: "Right length and tone",
  },
  example: {
    name: "Example",
    text: "Use our usual format: a bold headline, then What / When / Where / Bring.",
    fixes: "Matches the house format",
  },
  success: {
    name: "Success criteria",
    text: "Done when every technician can see what to bring and replies to confirm by Wednesday noon.",
    fixes: "Has a checkable call to action",
  },
};

export type Brief = Readonly<Record<Ingredient, boolean>>;

export const EMPTY_BRIEF: Brief = { goal: false, context: false, constraints: false, example: false, success: false };

export function promptFor(brief: Brief): string {
  return [VAGUE_REQUEST, ...ORDER.filter((i) => brief[i]).map((i) => INGREDIENTS[i].text)].join(" ");
}

export interface Draft {
  headline: string;
  lines: string[];
  /** True when the draft rambles (no length constraint). */
  long: boolean;
}

/** Deterministic simulated draft: each ingredient changes one specific aspect. */
export function draftFor(brief: Brief): Draft {
  const headline = brief.goal
    ? brief.example
      ? "**Line 3 safety briefing — Thursday**"
      : "Reminder: Line 3 safety briefing on Thursday"
    : "Safety Meeting";
  const facts = brief.context;
  const lines: string[] = [];
  if (brief.example) {
    lines.push(`What: ${facts ? "the new sensor lockout procedure" : "safety topics"}`);
    lines.push(`When: ${facts ? "Thursday, 9:00" : "this week"}`);
    lines.push(`Where: ${facts ? "Training Room B" : "the usual place"}`);
    lines.push(`Bring: ${facts ? "your lockout padlock and ID badge" : "anything relevant"}`);
  } else if (facts) {
    lines.push(
      brief.constraints
        ? "Please come to Thursday's 9:00 briefing in Training Room B. We'll walk through the new sensor lockout procedure before next week's upgrade. Attendance is required."
        : "As part of Nova Industries' ongoing commitment to operational excellence and workplace safety, all relevant personnel are hereby advised that a mandatory briefing regarding the new sensor lockout procedure, which will be essential ahead of next week's planned upgrade activities, is scheduled for Thursday at 9:00 in Training Room B, and full attendance is expected from everyone concerned.",
    );
  } else {
    lines.push(
      brief.constraints
        ? "Safety matters. Please join the next safety meeting."
        : "Safety is one of the most important aspects of any workplace. Safety meetings provide an opportunity for teams to come together and discuss a wide range of safety-related topics, share experiences and reinforce best practices. Everyone is encouraged to participate actively and to keep safety front of mind at all times.",
    );
  }
  if (brief.goal && !brief.example) lines.push("Line 3 technicians: this one is for you.");
  if (brief.success) lines.push("Please reply “confirmed” by Wednesday noon.");
  return { headline, lines, long: !brief.constraints };
}

export function qualityChecks(brief: Brief): Array<{ id: Ingredient; label: string; met: boolean }> {
  return ORDER.map((i) => ({ id: i, label: INGREDIENTS[i].fixes, met: brief[i] }));
}

export function wordCount(d: Draft): number {
  return [d.headline.replace(/\*/g, ""), ...d.lines].join(" ").split(/\s+/).filter(Boolean).length;
}

export function isStudioComplete(brief: Brief, compared: boolean): boolean {
  return ORDER.every((i) => brief[i]) && compared;
}
