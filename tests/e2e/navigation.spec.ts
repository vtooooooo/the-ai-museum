import { expect, test } from "@playwright/test";
import { ask, openExhibit } from "./helpers";

const GALLERY_SLUGS = [
  "wake-up", "work-out", "get-ready", "eat-breakfast", "start-work",
  "fix-a-problem", "travel-back-home", "cook-dinner", "play-a-game", "get-ready-to-sleep",
];

test.describe("Navigation", () => {
  test("entrance: identity, timeline, begin your journey, map access — and no collection or cast sections", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("The AI");
    await expect(page.getByText("From artificial intelligence to human possibility.").first()).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "The Evolution of Intelligence" })).toBeVisible();
    await expect(page.getByText("From a question about machines to a transformation of human possibility.")).toBeVisible();
    await expect(page.getByText("The next chapter is yours to explore.")).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Begin your journey" })).toBeVisible();
    await expect(page.getByText("One ordinary day. Ten moments. Forty small discoveries about AI.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Start your day · 6:00 AM" })).toHaveAttribute("href", "/galleries/wake-up");
    await expect(page.getByRole("main").getByRole("link", { name: "Museum map" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Five wings, one journey" })).toHaveCount(0);
    for (const old of ["Nova", "Atlas", "Maya"]) await expect(page.getByText(old)).toHaveCount(0);
    await expect(page.getByTestId("continue")).toHaveCount(0); // first-time visitor
  });

  test("timeline is keyboard navigable and shows one milestone at a time", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const tabs = page.getByRole("tablist", { name: "Milestones" }).getByRole("tab");
    await expect(tabs).toHaveCount(6);
    await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
    const panel = page.getByRole("tabpanel");
    await expect(panel).toContainText("Can machines think?");
    await tabs.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator('[data-milestone="1956"]')).toHaveAttribute("aria-selected", "true");
    await expect(page.locator('[data-milestone="1956"]')).toBeFocused();
    await expect(panel).toContainText("The birth of AI");
    await page.keyboard.press("End");
    await expect(page.locator('[data-milestone="today"]')).toHaveAttribute("aria-selected", "true");
    await expect(panel).toContainText("The agentic era");
    await page.keyboard.press("Home");
    await expect(panel).toContainText("Can machines think?");
    await page.locator('[data-milestone="1997"]').click();
    await expect(panel).toContainText("Deep Blue");
    await page.getByRole("button", { name: "Later milestone" }).click();
    await expect(panel).toContainText("Attention Is All You Need");
  });

  test("on a narrow screen the timeline reads top to bottom, all six milestones", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.locator('[data-timeline="horizontal"]')).toBeHidden();
    const list = page.locator('[data-timeline="vertical"]');
    await expect(list.getByRole("listitem")).toHaveCount(6);
    for (const y of ["1950", "1956", "1997", "2017", "2022", "Today"]) await expect(list.getByText(y, { exact: true })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("footer is minimal: About, the real GitHub repository, creator and copyright", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("link")).toHaveCount(2);
    await expect(footer.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
    await expect(footer.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", "https://github.com/vtooooooo/the-ai-museum");
    await expect(footer).toContainText("Designed & developed by Vittu Ramadasu Darshan");
    await expect(footer).toContainText("© 2026 The AI Museum");
  });

  test("Step inside opens the first moment of the day", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Step inside" }).click();
    await expect(page).toHaveURL(/\/galleries\/wake-up$/);
    await expect(page.getByRole("heading", { level: 1, name: "Wake Up" })).toBeVisible();
    await expect(page.getByText("6:00 AM", { exact: true })).toBeVisible();
  });

  test("the map follows the day: ten timed rooms, a route, no directory", async ({ page }) => {
    await page.goto("/map");
    await expect(page.locator("[data-map-room]")).toHaveCount(10);
    await expect(page.locator("[data-day-path]")).toHaveCount(1);
    await expect(page.getByRole("link", { name: /^\d{1,2}:\d\d (AM|PM): .+ exhibits done\.$/ })).toHaveCount(10);
    await expect(page.getByRole("heading", { name: "Directory" })).toHaveCount(0);
    await page.locator('[data-map-room="g07"]').focus();
    await expect(page.getByRole("heading", { level: 2, name: "Travel Back Home" })).toBeVisible();
    await page.locator('[data-map-room="g07"]').click();
    await expect(page).toHaveURL(/travel-back-home$/);
  });

  test("map reflects visited and completed galleries", async ({ page }) => {
    await page.goto("/galleries/get-ready");
    await page.waitForFunction(() => localStorage.getItem("ai-museum:progress") !== null);
    await page.goto("/");
    await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem("ai-museum:progress")!);
      for (const n of [1, 2, 3, 4]) raw.exhibits[`g02-e${n}`] = { visitedAt: 1, completedAt: 2 };
      raw.exhibits["g05-e1"] = { visitedAt: 3 };
      localStorage.setItem("ai-museum:progress", JSON.stringify(raw));
    });
    await page.goto("/map");
    await expect(page.locator('[data-map-room="g03"]')).toHaveAttribute("data-status", "visited");
    await expect(page.locator('[data-map-room="g02"]')).toHaveAttribute("data-status", "completed");
    await expect(page.locator('[data-map-room="g05"]')).toHaveAttribute("data-status", "in-progress");
    await expect(page.locator('[data-map-room="g10"]')).toHaveAttribute("data-status", "available");
  });

  test("every wing and gallery page renders, with no locked galleries", async ({ page }) => {
    for (const w of ["discovery", "technology", "engineering", "connection", "transformation"]) {
      await page.goto(`/wings/${w}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(2);
    }
    for (const slug of GALLERY_SLUGS) {
      const res = await page.goto(`/galleries/${slug}`);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("link", { name: /^Exhibit [1-4]:/ })).toHaveCount(4);
      await expect(page.getByRole("main").getByRole("link", { name: "Start", exact: true })).toBeVisible();
    }
  });

  test("an exhibit: one title, one activity, then the takeaway and one Next button", async ({ page }) => {
    await openExhibit(page, "/galleries/wake-up/good-morning");
    await expect(page.locator("#exhibit-title")).toHaveText("Good morning");
    await expect(page.locator("[data-learn]")).toHaveCount(0);
    await expect(page.locator("[data-next]")).toHaveCount(0);
    await ask(page, "Plan my morning");
    await expect(page.locator("[data-block]").first()).toBeVisible();
    await expect(page.locator("[data-learn]")).toContainText("generative AI");
    await page.locator("[data-next]").click();
    await expect(page.locator("#exhibit-title")).toHaveText("Make it your day");
    await expect(page.getByText("2 of 4")).toBeVisible();
  });

  test("direct exhibit links, gallery link, and browser back/forward", async ({ page }) => {
    await page.goto("/galleries/wake-up/something-isnt-right");
    await expect(page.locator("#exhibit-title")).toHaveText("Something isn't right");
    await page.getByRole("navigation", { name: "Exhibits in this gallery" }).getByRole("link", { name: /Wake Up/ }).click();
    await expect(page).toHaveURL(/wake-up$/);
    await page.getByRole("link", { name: /^Exhibit 4:/ }).click();
    await expect(page).toHaveURL(/take-control$/);
    await page.goBack();
    await expect(page).toHaveURL(/wake-up$/);
    await page.goBack();
    await expect(page).toHaveURL(/something-isnt-right$/);
  });

  test("links from the first edition redirect to the same place in the new day", async ({ page }) => {
    await page.goto("/galleries/hall-of-intelligence/prediction-machine");
    await expect(page).toHaveURL(/\/galleries\/wake-up\/good-morning$/);
    await page.goto("/galleries/wake-up/sounds-sure-but-wrong"); // the quiz edition
    await expect(page).toHaveURL(/\/galleries\/wake-up\/make-it-your-day$/);
    await page.goto("/galleries/future-enterprise");
    await expect(page).toHaveURL(/\/galleries\/get-ready-to-sleep$/);
  });

  test("unknown rooms return the museum 404", async ({ page }) => {
    for (const p of ["/galleries/nope", "/galleries/wake-up/nope", "/wings/nope", "/galleries/nope/badge"]) {
      const res = await page.goto(p);
      expect(res?.status()).toBe(404);
      await expect(page.getByText("This room is not part of the collection.")).toBeVisible();
    }
  });

  test("a badge page before the gallery is finished lists what's left", async ({ page }) => {
    await page.goto("/galleries/cook-dinner/badge");
    await expect(page.locator('[data-badge="g08"]')).toHaveAttribute("data-earned", "false");
    await expect(page.getByText("0 of 4 done. Finish all four to collect this badge.")).toBeVisible();
    await expect(page.getByRole("main").getByRole("link", { name: /^1\./ })).toBeVisible();
  });

  test("returning visitor is offered to continue", async ({ page }) => {
    await page.goto("/galleries/wake-up/make-it-your-day");
    await page.waitForFunction(() => localStorage.getItem("ai-museum:progress") !== null);
    await page.goto("/");
    await expect(page.getByTestId("continue")).toContainText("Continue");
    await page.getByTestId("continue").getByRole("link").click();
    await expect(page).toHaveURL(/wake-up\/good-morning$/);
  });
});
