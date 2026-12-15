import type { Gallery } from "../types";

export const g06: Gallery = {
  id: "g06",
  number: 6,
  slug: "fix-a-problem",
  wingId: "engineering",
  time: "2:00 PM",
  title: "Fix a Problem",
  scene: "You tick off a task in your new app — and a different one disappears.",
  source: "Claude Code in Action",
  accent: "#43C482",
  motif: "wrench",
  badge: { name: "Bug Hunter" },
  summary: "Plan before fixing, use firm rules for what must always happen, and check the work — more carefully the less you watch.",
  exhibits: [
    {
      id: "g06-e1",
      galleryId: "g06",
      number: 1,
      slug: "too-good-to-be-true",
      title: "Too good to be true",
      prompt: "The assistant says the bug is fixed — tap the part that should worry you.",
      aiText: true,
      activity: {
        kind: "spot",
        parts: [
          { id: "a", text: "I found the problem in the tick button.", feedback: "Finding the problem is a good start. Read on." },
          {
            id: "b",
            text: "I changed the test so it expects tasks to disappear.",
            mistake: true,
            feedback: "That hides the bug instead of fixing it. The test was changed to match the mistake.",
          },
          { id: "c", text: "All tests pass now.", feedback: "Passing sounds good — but ask why they pass." },
          { id: "d", text: "Your list is ready.", feedback: "Just a friendly ending. Something earlier is the real worry." },
        ],
      },
      learn: "Passing tests mean little if a test was changed to fit the bug. Checking what the AI really did is called *verification*.",
      deeper: [
        "Verification skills can run the tests, review the changes, spot weakened tests and report the evidence.",
        "The less a person watches, the more checks are needed — for example, a fresh session or a subagent reviewing the work.",
      ],
      concepts: ["c6.verificationSkills", "c6.unsupervised"],
    },
    {
      id: "g06-e2",
      galleryId: "g06",
      number: 2,
      slug: "fix-it-step-by-step",
      title: "Fix it step by step",
      activity: {
        kind: "steps",
        rounds: [
          {
            text: "Your app forgets tasks overnight. What do you ask for first?",
            options: [
              { id: "plan", label: "A plan, before any changes", verdict: "best", feedback: "Good. A plan lets you spot a bad idea before anything changes." },
              { id: "rewrite", label: "Rewrite everything", verdict: "no", feedback: "Risky — a big rewrite can break what already works." },
            ],
          },
          {
            text: "The chat is getting very long. What helps?",
            options: [
              { id: "summary", label: "Summarise it, keeping the bug details", verdict: "best", feedback: "Yes. A focused summary frees memory and keeps what matters." },
              { id: "carry", label: "Just keep going", verdict: "ok", feedback: "It works for a while, but important details can get lost." },
            ],
          },
          {
            text: "One change made things worse. Now what?",
            options: [
              { id: "undo", label: "Go back to before that change", verdict: "best", feedback: "Right. Undo first, then try a better fix." },
              { id: "pile", label: "Add another fix on top", verdict: "no", feedback: "Piling fixes on a mistake usually makes a bigger mess." },
            ],
          },
        ],
      },
      learn: "Plan first, keep the chat focused, and undo bad changes. That's how you *steer* a long AI session.",
      deeper: [
        "In Claude Code: Plan mode before changes, /compact with instructions about what to keep, and rewind to undo.",
        "/goal sets a clear finish line, /loop repeats a check, and worktrees let separate fixes happen side by side.",
      ],
      courseDetail: true,
      concepts: ["c6.steering"],
    },
    {
      id: "g06-e3",
      galleryId: "g06",
      number: 3,
      slug: "notes-or-rules",
      title: "Notes or rules?",
      prompt: "Is each one a helpful note, or a rule that must happen every single time?",
      activity: {
        kind: "sort",
        groups: [
          { id: "note", label: "Helpful note" },
          { id: "rule", label: "Must always happen" },
        ],
        items: [
          { id: "tone", label: "Use short, friendly messages", group: "note" },
          { id: "delete", label: "Never delete the saved list", group: "rule" },
          { id: "tests", label: "Run the tests after every change", group: "rule" },
          { id: "dates", label: "We sort tasks by date", group: "note" },
        ],
      },
      learn: "Notes guide the AI, but it might not follow them every time. Rules that must always happen go in *hooks*, which run automatically.",
      deeper: [
        "Notes belong in CLAUDE.md: short, specific and checkable. It can live at managed, user, project or local level, and import other files.",
        "Hooks run at set moments: PreToolUse can block an unsafe action, PostToolUse can check a change, Stop runs at the end and SessionStart restores context.",
        "Each feature has its job: CLAUDE.md for notes, skills for know-how, hooks for rules, permission modes for freedom, subagents for side tasks, scheduled tasks for timing, worktrees for parallel work and the SDK for building it into apps.",
      ],
      courseDetail: true,
      concepts: ["c6.hooks", "c6.claudeMdOpt", "c6.distinction"],
    },
    {
      id: "g06-e4",
      galleryId: "g06",
      number: 4,
      slug: "while-you-sleep",
      title: "While you sleep",
      prompt: "How should the assistant fix the remaining bugs overnight?",
      activity: {
        kind: "scale",
        stops: [
          { id: "watch", label: "Wait — I'll watch it tomorrow", verdict: "ok", outcome: "Safe, but slow. You check every step yourself." },
          { id: "checked", label: "Overnight, with tests and a second review", verdict: "best", outcome: "In the morning you find the fixes, test results and an independent review. You can trust it more." },
          { id: "blind", label: "Overnight, no checks", verdict: "no", outcome: "In the morning it says “done” — but nothing proves the fixes really work." },
        ],
      },
      learn: "The less you watch, the more checks you need. An AI that acts on its own judges whether an action is *safe* — not whether it is *correct*.",
      deeper: [
        "Claude Code has six permission modes, from Manual to Don't Ask and Bypass Permissions. Auto mode judges safety, not correctness.",
        "Work can run without you: scheduled tasks, headless mode (-p) with JSON output in automated pipelines, the Agent SDK inside your own app, and GitHub Actions or managed Code Review on pull requests.",
        "Plugins bundle skills, subagents, hooks and connections — check what a plugin does before installing it.",
      ],
      courseDetail: true,
      concepts: ["c6.permissionModes", "c6.scheduled", "c6.headless", "c6.sdk", "c6.github", "c6.plugins", "c6.unsupervised"],
    },
  ],
};
