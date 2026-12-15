import type { Gallery } from "../types";

export const g04: Gallery = {
  id: "g04",
  number: 4,
  slug: "eat-breakfast",
  wingId: "technology",
  time: "8:00 AM",
  title: "Eat Breakfast",
  scene: "You're hungry, and you want to make breakfast from whatever is at home.",
  source: "Claude Platform 101",
  accent: "#7DB2F5",
  motif: "cup",
  badge: { name: "Breakfast Chef" },
  summary: "An AI agent works in a loop: it looks, decides, acts with tools and checks — keeping just the information it needs.",
  exhibits: [
    {
      id: "g04-e1",
      galleryId: "g04",
      number: 1,
      slug: "look-decide-act",
      title: "Look, decide, act",
      prompt: "Put the breakfast steps in order.",
      activity: {
        kind: "order",
        steps: [
          { id: "look", label: "Look in the fridge" },
          { id: "decide", label: "Decide: eggs on toast" },
          { id: "cook", label: "Cook the eggs" },
          { id: "taste", label: "Taste — needs salt?" },
          { id: "fix", label: "Add salt, then serve" },
        ],
        start: ["cook", "taste", "look", "fix", "decide"],
      },
      learn: "An agent looks, decides, acts, then checks and repeats until the job is done. This is called the *agent loop*.",
      deeper: ["A coding agent such as Claude Code works the same way: it writes code, runs it, tests it and fixes it."],
      courseDetail: true,
      concepts: ["c4.agentLoop", "c4.claudeCode"],
    },
    {
      id: "g04-e2",
      galleryId: "g04",
      number: 2,
      slug: "the-right-tools",
      title: "The right tools",
      prompt: "Which tools should an agent have to make pancakes?",
      activity: {
        kind: "pickMany",
        items: [
          { id: "recipe", label: "Read the recipe", correct: true, feedback: "It needs the recipe to know what to do." },
          { id: "fridge", label: "Check the fridge", correct: true, feedback: "It needs to know what ingredients you have." },
          { id: "timer", label: "Set a timer", correct: true, feedback: "A timer stops the pancakes burning." },
          { id: "oven", label: "Buy a new oven", correct: false, feedback: "Buying an oven isn't needed — and spends your money." },
          { id: "neighbour", label: "Text your neighbour", correct: false, feedback: "Texting your neighbour doesn't help make pancakes." },
        ],
      },
      learn: "An agent can only use the tools you give it — so give it the ones the job needs, and no more. This is called *tool use*.",
      deeper: [
        "In the course, ready-made tools include web search, web fetch, code execution, memory and Bash.",
        "MCP makes it easier to connect AI to other apps, and skills give it reusable instructions for jobs it does often.",
      ],
      courseDetail: true,
      concepts: ["c4.toolUse", "c4.builtinTools", "c4.mcp", "c4.skills"],
    },
    {
      id: "g04-e3",
      galleryId: "g04",
      number: 3,
      slug: "think-first",
      title: "Think first?",
      activity: {
        kind: "steps",
        rounds: [
          {
            text: "Making one slice of toast. Should the agent plan first?",
            options: [
              { id: "go", label: "Just make it", verdict: "best", feedback: "Right — toast doesn't need a plan." },
              { id: "plan", label: "Plan carefully first", verdict: "ok", feedback: "It works, but planning toast just wastes time." },
            ],
          },
          {
            text: "Brunch for eight guests, and one can't eat nuts. Should the agent plan first?",
            options: [
              { id: "go", label: "Just start cooking", verdict: "no", feedback: "Risky — it could forget the nut allergy." },
              { id: "plan", label: "Think it through first", verdict: "best", feedback: "Yes. A tricky job is worth planning." },
            ],
          },
        ],
      },
      learn: "Simple jobs need little thought; tricky ones are worth planning. AI can take extra time to reason too — this is called *extended thinking*.",
      deeper: ["Thinking longer takes more time and costs more, so it's best saved for hard problems."],
      concepts: ["c4.thinking"],
    },
    {
      id: "g04-e4",
      galleryId: "g04",
      number: 4,
      slug: "a-tidy-notepad",
      title: "A tidy notepad",
      prompt: "The agent's notepad is full of old shopping lists — what helps it most?",
      activity: {
        kind: "choose",
        options: [
          { id: "keep", label: "Keep every old list", verdict: "no", feedback: "Too much clutter — the important bits get lost." },
          {
            id: "summary",
            label: "Keep a short summary, and look things up when needed",
            verdict: "best",
            feedback: "Yes. Just the right information, at the right time.",
          },
          { id: "bin", label: "Throw everything away", verdict: "no", feedback: "Then it forgets what you like and what you have." },
        ],
      },
      learn: "An agent works best with just the right information in front of it. Keeping it tidy is called *context management*.",
      deeper: [
        "In the course: look things up only when needed, compact long histories into summaries, cache repeated prompts and keep a memory.",
        "For long jobs, managed agents can run for hours, coordinate several agents, check results and handle permissions. They are built from an Agent, an Environment, a Session and Events.",
      ],
      courseDetail: true,
      concepts: ["c4.contextMgmt", "c4.managedAgents", "c4.managedComponents"],
    },
  ],
};
