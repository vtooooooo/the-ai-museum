export const SITE = {
  name: "The AI Museum",
  tagline: "From artificial intelligence to human possibility.",
  philosophy: ["Explore", "Experience", "Experiment", "Understand"] as const,
  description:
    "An independent, interactive digital museum that explains how AI works — and how people and organisations put it to good use — through stories, simulations and hands-on exhibits. No account, no installation.",
  /** Update before publishing. Shown on the About page and souvenir. */
  creator: {
    name: "an independent learner",
    url: "" as string,
  },
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;
