export const SITE = {
  name: "The AI Museum",
  tagline: "From artificial intelligence to human possibility.",
  welcome:
    "Ten galleries. Forty hands-on exhibits. Discover how artificial intelligence really works — by doing, not reading.",
  philosophy: ["Explore", "Experience", "Experiment", "Understand"] as const,
  description:
    "An independent, interactive digital museum that explains how AI works — and how people and organisations put it to good use — through stories, simulations and hands-on exhibits. No account, no installation.",
  /** Shown in the footer, on the About page and on the souvenir. */
  creator: {
    name: "Vittu Ramadasu Darshan",
    url: "" as string,
  },
  repository: "https://github.com/vtooooooo/the-ai-museum",
  copyright: "© 2026 The AI Museum",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;
