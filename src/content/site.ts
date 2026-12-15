export const SITE = {
  name: "The AI Museum",
  tagline: "From artificial intelligence to human possibility.",
  welcome: "One ordinary day. Ten moments. Forty small discoveries about AI.",
  philosophy: ["Explore", "Experience", "Experiment", "Understand"] as const,
  description:
    "An independent, interactive digital museum. Live one ordinary day, from waking up to going to sleep, and discover how AI works in forty small hands-on exhibits. No account, no installation.",
  /** Shown in the footer, on the About page and on the souvenir. */
  creator: {
    name: "Vittu Ramadasu Darshan",
    url: "" as string,
  },
  repository: "https://github.com/vtooooooo/the-ai-museum",
  copyright: "© 2026 The AI Museum",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;
