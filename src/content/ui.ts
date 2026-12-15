/** Short interface words used by shared components. Museum copy lives here, not in components. */
export const UI = {
  nextExhibit: "Next",
  collectBadge: "Collect your badge",
  goDeeper: "Go deeper",
  start: "Start",
  continue: "Continue",
  map: "Map",
  of: "of",
  courseDetail: "As taught in the course — product details may change.",
  badge: {
    earned: "Badge collected",
    notYet: (done: number) => `${done} of 4 done. Finish all four to collect this badge.`,
    next: "Next",
    finale: "You lived a whole day with AI.",
    finaleLine: "Every badge is yours. Your passport and souvenir are ready.",
    passport: "See your passport",
  },
} as const;
