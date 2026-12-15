import type { Gallery } from "../types";

export const g02: Gallery = {
  id: "g02",
  number: 2,
  slug: "work-out",
  wingId: "discovery",
  time: "6:30 AM",
  title: "Work Out",
  scene: "You want to get fit, so you ask an AI to help plan your workout.",
  source: "AI Fluency for Builders",
  accent: "#D8775A",
  motif: "pulse",
  badge: { name: "Personal Best" },
  summary: "AI can do the busywork, but you give clear instructions, check the result and stay responsible for it.",
  exhibits: [
    {
      id: "g02-e1",
      galleryId: "g02",
      number: 1,
      slug: "who-does-what",
      title: "Who does what?",
      prompt: "Should the AI do it, or should you?",
      activity: {
        kind: "sort",
        groups: [
          { id: "ai", label: "AI" },
          { id: "you", label: "You" },
        ],
        items: [
          { id: "plan", label: "Write a first draft of the plan", group: "ai" },
          { id: "count", label: "Add up your weekly minutes", group: "ai" },
          { id: "knee", label: "Decide if your sore knee is OK to run", group: "you" },
          { id: "stretch", label: "List some warm-up stretches", group: "ai" },
          { id: "health", label: "Choose what health details to share", group: "you" },
        ],
      },
      learn: "Let AI do the busywork, and keep the decisions that need your judgment. This is called *delegation*.",
      deeper: [
        "Before handing a task to AI, ask: does it need human nuance, judgment or private information? If so, keep it yourself.",
        "A good rule: delegate the doing, not the responsibility.",
      ],
      concepts: ["c2.delegation", "c2.responsible", "c2.principle"],
    },
    {
      id: "g02-e2",
      galleryId: "g02",
      number: 2,
      slug: "say-what-you-need",
      title: "Say what you need",
      prompt: "Pick everything the AI should know to plan your workout.",
      activity: {
        kind: "pickMany",
        items: [
          { id: "time", label: "You have 20 minutes", correct: true, feedback: "Your time matters: the plan has to fit it." },
          { id: "level", label: "You're a beginner", correct: true, feedback: "Your level matters: it changes how hard the plan should be." },
          { id: "kit", label: "You have no equipment", correct: true, feedback: "Your equipment matters: no point planning weights you don't have." },
          { id: "knee", label: "Your knee is a bit sore", correct: true, feedback: "Your sore knee matters: the plan should go easy on it." },
          { id: "colour", label: "Your favourite colour", correct: false, feedback: "Your favourite colour doesn't change a workout." },
        ],
      },
      learn: "The clearer you describe what you want, the better the plan fits you. This is called *description*.",
      deeper: [
        "AI is built from three ingredients: algorithms, data and computing power. It still can't guess what only you know — you have to say it.",
      ],
      concepts: ["c2.description", "c2.foundations"],
    },
    {
      id: "g02-e3",
      galleryId: "g02",
      number: 3,
      slug: "check-the-plan",
      title: "Check the plan",
      prompt: "Tap the step that doesn't fit a gentle 20-minute plan for a beginner.",
      aiText: true,
      activity: {
        kind: "spot",
        parts: [
          { id: "a", text: "Warm up for 3 minutes.", feedback: "A short warm-up is a good start." },
          { id: "b", text: "Do 10 slow squats.", feedback: "Slow squats suit a beginner." },
          { id: "c", text: "Rest for 30 seconds.", feedback: "Resting is part of a good plan." },
          {
            id: "d",
            text: "Then run 15 kilometres.",
            mistake: true,
            feedback: "15 km takes over an hour and is far too hard for a gentle beginner plan. The AI missed what you asked for.",
          },
          { id: "e", text: "Finish with stretches.", feedback: "Stretching at the end is sensible." },
        ],
      },
      learn: "An AI answer can look fine and still miss something important. Checking it carefully is called *discernment*.",
      deeper: ["Look for blind spots, gaps and mistakes — especially in things that could affect your health, money or safety."],
      concepts: ["c2.discernment"],
    },
    {
      id: "g02-e4",
      galleryId: "g02",
      number: 4,
      slug: "it-is-your-workout",
      title: "It's your workout",
      activity: {
        kind: "steps",
        rounds: [
          {
            text: "After a week, the plan makes your knee hurt. What do you do?",
            options: [
              { id: "keep", label: "Keep going — the AI made it", verdict: "no", feedback: "The AI won't feel your knee. It's up to you to act." },
              { id: "change", label: "Change the plan, or start again", verdict: "best", feedback: "Yes. If something isn't working, fix it or rebuild it." },
              { id: "quit", label: "Give up exercising", verdict: "no", feedback: "No need to quit — a better plan can fix this." },
            ],
          },
          {
            text: "Who is responsible for your workout?",
            options: [
              { id: "ai", label: "The AI", verdict: "no", feedback: "The AI helps, but the result is yours." },
              { id: "you", label: "You", verdict: "best", feedback: "Right. You own the result, whoever helped make it." },
              { id: "nobody", label: "Nobody", verdict: "no", feedback: "Someone always owns the result — and here, it's you." },
            ],
          },
        ],
      },
      learn: "You own the result: if the plan isn't working, you change it or start over. This is called *diligence*.",
      deeper: [
        "Delegation, description, discernment and diligence are the four skills of AI fluency. Describing and checking happen again and again in a small loop; deciding what to hand over and owning the result form the bigger loop around it.",
        "AI is great at the doing. People bring the rest: understanding needs, deciding what to make, how to shape it, judging quality and sharing it.",
      ],
      concepts: ["c2.diligence", "c1.fluency4d", "c2.loops", "c2.toolkit"],
    },
  ],
};
