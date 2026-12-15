import type { Gallery } from "../types";

export const g09: Gallery = {
  id: "g09",
  number: 9,
  slug: "play-a-game",
  wingId: "transformation",
  time: "8:30 PM",
  title: "Play a Game",
  scene: "Friends come over for game night, and you wonder if AI could make it even better.",
  source: "Delivery Methodology",
  accent: "#E8AC48",
  motif: "dice",
  badge: { name: "Game Master" },
  summary: "Pick a use for AI that really matters, test it small, and measure before and after to see if it truly helped.",
  exhibits: [
    {
      id: "g09-e1",
      galleryId: "g09",
      number: 1,
      slug: "worth-trying",
      title: "Worth trying?",
      prompt: "Where would AI make the biggest difference to game night?",
      activity: {
        kind: "choose",
        layout: "pair",
        options: [
          { id: "dice", label: "Rolling the dice for you", verdict: "no", feedback: "That only does the same thing a tiny bit faster. You can roll dice yourself!" },
          { id: "story", label: "Inventing a brand-new mystery game for your group each week", verdict: "best", feedback: "Yes — that makes something possible that you couldn't easily do before." },
        ],
      },
      learn: "The best uses of AI don't just do the same thing a bit faster — they make something new possible. Choosing well is called *qualifying a use case*.",
      deeper: [
        "Good candidates happen often, are complex enough to matter, can be measured, and involve people who are ready.",
        "At work, big wins often come from modernising old code, building new features, moving code to new systems, and adding tests or documentation.",
      ],
      courseDetail: true,
      concepts: ["c9.qualification", "c9.patterns"],
    },
    {
      id: "g09-e2",
      galleryId: "g09",
      number: 2,
      slug: "plan-a-fair-test",
      title: "Plan a fair test",
      prompt: "Put the steps of your game-night experiment in order.",
      activity: {
        kind: "order",
        steps: [
          { id: "friends", label: "Pick friends who play this game often" },
          { id: "better", label: "Agree what “better” means" },
          { id: "now", label: "Note how games go now" },
          { id: "try", label: "Play with AI for a few weeks" },
          { id: "compare", label: "Compare before and after" },
        ],
        start: ["try", "compare", "friends", "now", "better"],
      },
      learn: "Before trying something new, decide what “better” means and note how things are now. A small, planned trial is called a *pilot*.",
      deeper: [
        "At work, the course suggests at least 15 developers who own the task, with scope, length, starting measurements, success targets and review dates set before kickoff.",
        "A 30-day plan: prepare and measure, a supervised first week, more independence in weeks 2–3, measure in week 4, and show the results on day 30.",
      ],
      courseDetail: true,
      concepts: ["c9.pilot", "c9.activation"],
    },
    {
      id: "g09-e3",
      galleryId: "g09",
      number: 3,
      slug: "did-it-help",
      title: "Did it help?",
      prompt: "After a month, which signs show AI made game night better?",
      activity: {
        kind: "pickMany",
        items: [
          { id: "shorter", label: "Games end 20 minutes sooner", correct: true },
          { id: "arguments", label: "No more arguments about the rules", correct: true },
          { id: "again", label: "Friends ask to play again", correct: true },
          { id: "words", label: "The AI uses fancy words", correct: false, feedback: "Fancy words don't make game night better." },
          { id: "logo", label: "The app has a shiny logo", correct: false, feedback: "A shiny logo isn't a result." },
        ],
      },
      learn: "Compare before and after — time, quality and how people feel — to know if it really helped. That payoff is called *ROI*, the return on what you put in.",
      deeper: [
        "At work, ROI looks at productivity, quality, how much people use the tool and how they feel about it — then turns the before-and-after into business value.",
      ],
      courseDetail: true,
      concepts: ["c9.roi"],
    },
    {
      id: "g09-e4",
      galleryId: "g09",
      number: 4,
      slug: "keep-it-going",
      title: "Keep it going",
      activity: {
        kind: "steps",
        rounds: [
          {
            text: "Week one: everyone is slower while learning the new helper. What do you do?",
            options: [
              { id: "quit", label: "Give up", verdict: "no", feedback: "A slow start is normal. Giving up too early wastes the effort." },
              { id: "help", label: "Keep going and help each other", verdict: "best", feedback: "Yes — a little coaching gets everyone past the slow start." },
              { id: "blame", label: "Blame the AI", verdict: "no", feedback: "Learning takes time. Helping each other works better than blaming." },
            ],
          },
          {
            text: "Who keeps the game's helper notes up to date?",
            options: [
              { id: "fan", label: "One friend who loves it", verdict: "best", feedback: "Yes — one keen owner keeps everything fresh and helps others." },
              { id: "nobody", label: "Nobody", verdict: "no", feedback: "Without an owner, notes go stale and people stop using them." },
              { id: "ai", label: "The AI, on its own", verdict: "no", feedback: "Someone still needs to own it and check it." },
            ],
          },
          {
            text: "Another group wants to play. What do you give them?",
            options: [
              { id: "kit", label: "Your notes, saved helpers and results", verdict: "best", feedback: "Yes — now they can carry on without you." },
              { id: "none", label: "Nothing — they'll work it out", verdict: "no", feedback: "They'd have to start from scratch." },
            ],
          },
        ],
      },
      learn: "New things often feel slower at first. A *champion* who keeps things up to date, and a good handover, keep it working without you.",
      deeper: [
        "Common reasons pilots fail: no starting measurements, no champion, a use that's too small, never moving beyond supervised use, out-of-date instructions, a weak story about value, and slow access approvals.",
        "A full delivery plan covers four parts: choosing the use case, the pilot design, an ROI scorecard and a champion plan.",
      ],
      courseDetail: true,
      concepts: ["c9.change", "c9.champion", "c9.handoff", "c9.failures", "c9.planPack"],
    },
  ],
};
