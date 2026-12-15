/**
 * Links from the first edition of the museum (before "A Day in Your Life") keep working:
 * each old gallery and exhibit redirects to the gallery and exhibit in the same position.
 * Exhibit links from the quiz edition of "A Day in Your Life" redirect the same way.
 * Plain data with no imports, so next.config.ts can read it. Checked by tests/unit/legacy.test.ts.
 */
export const LEGACY: readonly (readonly [
  oldGallery: string,
  newGallery: string,
  oldExhibits: readonly string[],
  newExhibits: readonly string[],
  /** Exhibit slugs from the quiz edition of "A Day in Your Life", same positions. */
  quizExhibits: readonly string[],
])[] = [
  ["hall-of-intelligence", "wake-up", ["prediction-machine", "confidence-trap", "memory-chamber", "two-kinds-of-intelligence"], ["good-morning", "make-it-your-day", "something-isnt-right", "take-control"], ["guess-the-missing-word", "sounds-sure-but-wrong", "too-much-to-remember", "predict-or-create"]],
  ["human-advantage", "work-out", ["delegation-desk", "instruction-studio", "review-room", "builders-journey"], ["share-the-work", "make-it-personal", "make-it-better", "ready-to-go"], ["who-does-what", "say-what-you-need", "check-the-plan", "it-is-your-workout"]],
  ["engine-room", "get-ready", ["behind-the-conversation", "choose-your-engine", "build-the-platform", "resource-control-panel"], ["whats-in-your-wardrobe", "dress-for-the-day", "something-doesnt-match", "try-it-on"], ["right-model-for-the-job", "just-enough", "chat-or-code", "build-scale-run"]],
  ["agent-laboratory", "eat-breakfast", ["build-an-agent", "tool-cabinet", "context-laboratory", "managed-agent-station"], ["whats-for-breakfast", "open-the-fridge", "were-out-of-something", "breakfast-is-ready"], ["look-decide-act", "the-right-tools", "think-first", "a-tidy-notepad"]],
  ["builders-workshop", "start-work", ["explore-plan-code-commit", "permission-gate", "memory-board", "repair-workshop"], ["i-need-an-app", "watch-it-build", "make-it-yours", "put-it-to-work"], ["look-before-you-build", "build-in-order", "say-it-clearly", "how-much-freedom"]],
  ["mission-control", "fix-a-problem", ["autonomy-console", "safety-checkpoint", "automation-scheduler", "verification-center"], ["something-broke", "think-before-acting", "fix-it-safely", "never-again"], ["too-good-to-be-true", "fix-it-step-by-step", "notes-or-rules", "while-you-sleep"]],
  ["connection-hub", "travel-back-home", ["universal-connector", "follow-the-signal", "three-doors", "connection-inspector"], ["time-to-go-home", "connect-your-world", "change-of-plans", "pick-up-groceries"], ["one-plug-for-everything", "tool-information-or-instruction", "will-i-be-late", "test-the-connection"]],
  ["skills-library", "cook-dinner", ["teach-once", "knowledge-shelves", "expertise-exchange", "broken-skill"], ["lets-cook", "thats-not-how-i-like-it", "remember-my-recipe", "try-something-different"], ["teach-it-once", "which-card-fits", "only-what-you-need", "the-forgotten-recipe"]],
  ["delivery-studio", "play-a-game", ["find-the-opportunity", "design-the-pilot", "prove-the-value", "handoff-challenge"], ["play-normally", "play-with-ai", "did-it-help", "find-a-better-way"], ["worth-trying", "plan-a-fair-test", "did-it-help", "keep-it-going"]],
  ["future-enterprise", "get-ready-to-sleep", ["enterprise-blueprint", "j-curve", "adoption-strategy", "transformation-challenge"], ["look-back-at-your-day", "what-worked-for-you", "set-your-boundaries", "tomorrow-starts-here"], ["slower-before-faster", "early-signs-later-results", "your-rules-for-tomorrow", "learning-together"]],
];

export function legacyRedirects() {
  return LEGACY.flatMap(([og, ng, oes, nes, qes]) => [
    { source: `/galleries/${og}`, destination: `/galleries/${ng}`, permanent: true },
    ...oes.map((oe, i) => ({ source: `/galleries/${og}/${oe}`, destination: `/galleries/${ng}/${nes[i]}`, permanent: true })),
    // A slug kept in the same place needs no redirect.
    ...qes.flatMap((qe, i) => (qe === nes[i] ? [] : [{ source: `/galleries/${ng}/${qe}`, destination: `/galleries/${ng}/${nes[i]}`, permanent: true }])),
  ]);
}
