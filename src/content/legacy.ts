/**
 * Links from the first edition of the museum (before "A Day in Your Life") keep working:
 * each old gallery and exhibit redirects to the gallery and exhibit in the same position.
 * Plain data with no imports, so next.config.ts can read it. Checked by tests/unit/legacy.test.ts.
 */
export const LEGACY: readonly (readonly [oldGallery: string, newGallery: string, oldExhibits: readonly string[], newExhibits: readonly string[]])[] = [
  ["hall-of-intelligence", "wake-up", ["prediction-machine", "confidence-trap", "memory-chamber", "two-kinds-of-intelligence"], ["guess-the-missing-word", "sounds-sure-but-wrong", "too-much-to-remember", "predict-or-create"]],
  ["human-advantage", "work-out", ["delegation-desk", "instruction-studio", "review-room", "builders-journey"], ["who-does-what", "say-what-you-need", "check-the-plan", "it-is-your-workout"]],
  ["engine-room", "get-ready", ["behind-the-conversation", "choose-your-engine", "build-the-platform", "resource-control-panel"], ["right-model-for-the-job", "just-enough", "chat-or-code", "build-scale-run"]],
  ["agent-laboratory", "eat-breakfast", ["build-an-agent", "tool-cabinet", "context-laboratory", "managed-agent-station"], ["look-decide-act", "the-right-tools", "think-first", "a-tidy-notepad"]],
  ["builders-workshop", "start-work", ["explore-plan-code-commit", "permission-gate", "memory-board", "repair-workshop"], ["look-before-you-build", "build-in-order", "say-it-clearly", "how-much-freedom"]],
  ["mission-control", "fix-a-problem", ["autonomy-console", "safety-checkpoint", "automation-scheduler", "verification-center"], ["too-good-to-be-true", "fix-it-step-by-step", "notes-or-rules", "while-you-sleep"]],
  ["connection-hub", "travel-back-home", ["universal-connector", "follow-the-signal", "three-doors", "connection-inspector"], ["one-plug-for-everything", "tool-information-or-instruction", "will-i-be-late", "test-the-connection"]],
  ["skills-library", "cook-dinner", ["teach-once", "knowledge-shelves", "expertise-exchange", "broken-skill"], ["teach-it-once", "which-card-fits", "only-what-you-need", "the-forgotten-recipe"]],
  ["delivery-studio", "play-a-game", ["find-the-opportunity", "design-the-pilot", "prove-the-value", "handoff-challenge"], ["worth-trying", "plan-a-fair-test", "did-it-help", "keep-it-going"]],
  ["future-enterprise", "get-ready-to-sleep", ["enterprise-blueprint", "j-curve", "adoption-strategy", "transformation-challenge"], ["slower-before-faster", "early-signs-later-results", "your-rules-for-tomorrow", "learning-together"]],
];

export function legacyRedirects() {
  return LEGACY.flatMap(([og, ng, oes, nes]) => [
    { source: `/galleries/${og}`, destination: `/galleries/${ng}`, permanent: true },
    ...oes.map((oe, i) => ({ source: `/galleries/${og}/${oe}`, destination: `/galleries/${ng}/${nes[i]}`, permanent: true })),
  ]);
}
