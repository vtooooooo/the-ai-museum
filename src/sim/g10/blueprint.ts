/**
 * g10-e1 The Enterprise Blueprint — staff the adoption team, then set the building's controls.
 */

export type RoleId = "sponsor" | "pm" | "it" | "enablement" | "comms";

export const ROLES: Record<RoleId, string> = {
  sponsor: "Executive Sponsor",
  pm: "Project Manager",
  it: "IT Lead",
  enablement: "Enablement Lead",
  comms: "Internal Communications Lead",
};

export const DUTIES: Array<{ id: string; text: string; role: RoleId }> = [
  { id: "why", text: "Champions the why and clears blockers at leadership level", role: "sponsor" },
  { id: "plan", text: "Runs the timeline, owners and launch plan", role: "pm" },
  { id: "sso", text: "Configures sign-on, provisioning and integrations", role: "it" },
  { id: "train", text: "Designs training and builds AI fluency", role: "enablement" },
  { id: "story", text: "Writes launch messages and shares success stories", role: "comms" },
];

export function judgeDuties(a: Readonly<Record<string, string | undefined>>) {
  const results = DUTIES.map((d) => ({ id: d.id, placed: a[d.id] !== undefined, correct: a[d.id] === d.role }));
  return { results, allPlaced: results.every((r) => r.placed), allCorrect: results.every((r) => r.correct), correctCount: results.filter((r) => r.correct).length };
}

export interface ControlOption {
  id: string;
  label: string;
  sound: boolean;
  consequence: string;
}

export interface Control {
  id: string;
  name: string;
  analogy: string;
  options: ControlOption[];
}

export const CONTROLS: Control[] = [
  {
    id: "sso",
    name: "Single sign-on (SSO)",
    analogy: "One staff key card opens the building — no separate keys for every door.",
    options: [
      { id: "on", label: "Sign in with Nova's company identity", sound: true, consequence: "Staff use one login; leaving the company switches it off everywhere." },
      { id: "passwords", label: "Everyone creates their own password", sound: false, consequence: "Hundreds of unmanaged passwords; no central way to revoke access." },
    ],
  },
  {
    id: "scim",
    name: "Provisioning (SCIM)",
    analogy: "HR's system issues and cancels badges automatically when people join or leave.",
    options: [
      { id: "auto", label: "Sync accounts automatically from the HR directory", sound: true, consequence: "Joiners get access on day one; leavers lose it the same day." },
      { id: "sheet", label: "IT updates a spreadsheet by hand", sound: false, consequence: "Leavers keep access for weeks; new starters wait." },
    ],
  },
  {
    id: "permissions",
    name: "Permissions",
    analogy: "Each badge opens only the rooms its holder needs.",
    options: [
      { id: "roles", label: "Role-based access by team", sound: true, consequence: "Finance features for finance, admin rights for a few admins." },
      { id: "admin", label: "Make everyone an admin", sound: false, consequence: "Anyone can change organisation settings or connect new systems." },
    ],
  },
  {
    id: "retention",
    name: "Data retention",
    analogy: "The records room keeps files for as long as policy says — then shreds them.",
    options: [
      { id: "policy", label: "Retention period set with legal and security", sound: true, consequence: "Conversations are kept as long as policy requires, and no longer." },
      { id: "forever", label: "Keep everything forever, just in case", sound: false, consequence: "Growing risk and cost; out of step with Nova's own data policy." },
    ],
  },
  {
    id: "integrations",
    name: "Integrations",
    analogy: "Covered walkways to other buildings — built where needed, inspected, with doors that lock.",
    options: [
      { id: "approved", label: "An approved, reviewed list of connections", sound: true, consequence: "Atlas reaches the CRM and document drive IT has vetted." },
      { id: "anything", label: "Let anyone connect any app", sound: false, consequence: "Unknown tools gain access to company data overnight." },
    ],
  },
  {
    id: "limits",
    name: "Usage limits",
    analogy: "Meters on the power supply, with a sensible cap per floor.",
    options: [
      { id: "monitored", label: "Per-team limits with usage monitoring", sound: true, consequence: "Spend is predictable; heavy users are visible, not surprising." },
      { id: "none", label: "No limits, check the bill later", sound: false, consequence: "One runaway workflow consumes the month's budget." },
    ],
  },
  {
    id: "launch",
    name: "Launch message",
    analogy: "The opening announcement on the building's noticeboard.",
    options: [
      { id: "purpose", label: "Why we're doing this, where to get help, realistic expectations, early wins to come", sound: true, consequence: "People know the purpose, find the enablement hub and expect a learning curve." },
      { id: "hype", label: "“AI will make everyone 10× faster from Monday”", sound: false, consequence: "Expectations no one can meet; trust drops at the first dip." },
      { id: "silent", label: "Say nothing and let people discover it", sound: false, consequence: "Most staff never find it; rumours fill the silence." },
    ],
  },
];

export function controlsVerdict(choices: Readonly<Record<string, string | undefined>>) {
  const results = CONTROLS.map((c) => {
    const opt = c.options.find((o) => o.id === choices[c.id]);
    return { id: c.id, set: !!opt, sound: !!opt?.sound };
  });
  return { results, allSet: results.every((r) => r.set), allSound: results.every((r) => r.sound), soundCount: results.filter((r) => r.sound).length };
}
