import { expect, test } from "@playwright/test";

const GALLERY_SLUGS = [
  "hall-of-intelligence", "human-advantage", "engine-room", "agent-laboratory", "builders-workshop",
  "mission-control", "connection-hub", "skills-library", "delivery-studio", "future-enterprise",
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
    await expect(page.getByRole("link", { name: "Enter Gallery 01" })).toHaveAttribute("href", "/galleries/hall-of-intelligence");
    await expect(page.getByRole("main").getByRole("link", { name: "Museum map" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Five wings, one journey" })).toHaveCount(0);
    await expect(page.getByText("Nova Industries")).toHaveCount(0);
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

  test("Step inside opens the first gallery", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Step inside" }).click();
    await expect(page).toHaveURL(/\/galleries\/hall-of-intelligence$/);
    await expect(page.getByRole("heading", { level: 1, name: "The Hall of Intelligence" })).toBeVisible();
  });

  test("map links every gallery by name, without a separate directory", async ({ page }) => {
    await page.goto("/map");
    const rooms = page.locator("[data-map-room]");
    await expect(rooms).toHaveCount(10);
    await expect(page.getByRole("link", { name: /^Gallery \d\d: .+ exhibits complete\.$/ })).toHaveCount(10);
    await expect(page.getByRole("heading", { name: "Directory" })).toHaveCount(0);
    await page.locator('[data-map-room="g07"]').focus();
    await expect(page.getByRole("heading", { level: 2, name: "The Connection Hub" })).toBeVisible();
    await page.locator('[data-map-room="g07"]').click();
    await expect(page).toHaveURL(/connection-hub$/);
  });

  test("map reflects visited and completed galleries", async ({ page }) => {
    await page.goto("/galleries/engine-room");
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
      await expect(page.getByRole("link", { name: /Enter gallery/ })).toHaveCount(2);
    }
    for (const slug of GALLERY_SLUGS) {
      const res = await page.goto(`/galleries/${slug}`);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("link", { name: /^Exhibit [1-4]:/ })).toHaveCount(4);
    }
  });

  test("direct exhibit links, gallery link, and browser back/forward", async ({ page }) => {
    await page.goto("/galleries/hall-of-intelligence/memory-chamber");
    await expect(page.locator("#exhibit-title")).toHaveText("The Memory Chamber");
    await page.getByRole("navigation", { name: "Exhibits in this gallery" }).getByRole("link", { name: /The Hall of Intelligence/ }).click();
    await expect(page).toHaveURL(/hall-of-intelligence$/);
    await page.getByRole("link", { name: /^Exhibit 4:/ }).click();
    await expect(page).toHaveURL(/two-kinds-of-intelligence$/);
    await page.goBack();
    await expect(page).toHaveURL(/hall-of-intelligence$/);
    await page.goBack();
    await expect(page).toHaveURL(/memory-chamber$/);
    await page.goForward();
    await expect(page).toHaveURL(/hall-of-intelligence$/);
  });

  test("unknown rooms return the museum 404", async ({ page }) => {
    for (const p of ["/galleries/nope", "/galleries/hall-of-intelligence/nope", "/wings/nope"]) {
      const res = await page.goto(p);
      expect(res?.status()).toBe(404);
      await expect(page.getByText("This room is not part of the collection.")).toBeVisible();
    }
  });

  test("gallery arrival: a short scene, then the exhibits — nothing blocks them", async ({ page }) => {
    await page.goto("/galleries/engine-room");
    const scene = page.getByRole("figure", { name: "The scene" });
    await expect(scene).toBeVisible();
    await expect(scene.getByRole("listitem").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /^Exhibit 1:/ })).toBeVisible();
    await page.getByRole("link", { name: "Enter the first exhibit" }).click();
    await expect(page).toHaveURL(/engine-room\/[a-z-]+$/);
    await expect(page.locator('[data-exhibit-step][aria-current="page"]')).toHaveCount(1);
  });

  test("exhibits: free selection, previous and next, onwards to the next gallery", async ({ page }) => {
    await page.goto("/galleries/hall-of-intelligence/prediction-machine");
    const strip = page.getByRole("navigation", { name: "Exhibits in this gallery" });
    await expect(strip.locator("[data-exhibit-step]")).toHaveCount(4);
    await strip.getByRole("link", { name: /^Exhibit 3:/ }).click();
    await expect(page.locator("#exhibit-title")).toHaveText("The Memory Chamber");
    const cont = page.getByRole("navigation", { name: "Continue" });
    await cont.getByRole("link", { name: /Confidence Trap/ }).click();
    await expect(page.locator("#exhibit-title")).toHaveText("The Confidence Trap");
    await page.goto("/galleries/hall-of-intelligence/two-kinds-of-intelligence");
    await page.getByRole("navigation", { name: "Continue" }).getByRole("link", { name: /Human Advantage/ }).click();
    await expect(page).toHaveURL(/\/galleries\/human-advantage$/);
    await page.goto("/galleries/future-enterprise");
    await page.getByRole("link", { name: /^Exhibit 4:/ }).click();
    await page.getByRole("navigation", { name: "Continue" }).getByRole("link", { name: /passport/i }).click();
    await expect(page).toHaveURL(/\/passport$/);
  });

  test("returning visitor is offered to continue", async ({ page }) => {
    await page.goto("/galleries/hall-of-intelligence/confidence-trap");
    await page.waitForFunction(() => localStorage.getItem("ai-museum:progress") !== null);
    await page.goto("/");
    await expect(page.getByTestId("continue")).toContainText("Continue");
    await page.getByTestId("continue").getByRole("link").click();
    await expect(page).toHaveURL(/hall-of-intelligence\/prediction-machine$/);
  });
});
