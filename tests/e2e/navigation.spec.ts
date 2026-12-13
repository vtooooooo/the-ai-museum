import { expect, test } from "@playwright/test";

const GALLERY_SLUGS = [
  "hall-of-intelligence", "human-advantage", "engine-room", "agent-laboratory", "builders-workshop",
  "mission-control", "connection-hub", "skills-library", "delivery-studio", "future-enterprise",
];

test.describe("Navigation", () => {
  test("entrance shows identity, wings preview and map access", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("The AI");
    await expect(page.getByText("From artificial intelligence to human possibility.").first()).toBeVisible();
    for (const w of ["Discovery", "Technology", "Engineering", "Connection", "Transformation"]) {
      await expect(page.getByRole("link", { name: new RegExp(w) }).first()).toBeVisible();
    }
    await expect(page.getByTestId("continue")).toHaveCount(0); // first-time visitor
  });

  test("Step inside opens the first gallery", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Step inside" }).click();
    await expect(page).toHaveURL(/\/galleries\/hall-of-intelligence$/);
    await expect(page.getByRole("heading", { level: 1, name: "The Hall of Intelligence" })).toBeVisible();
  });

  test("map links every gallery and the directory mirrors it", async ({ page }) => {
    await page.goto("/map");
    const rooms = page.locator("[data-map-room]");
    await expect(rooms).toHaveCount(10);
    await expect(page.locator("[data-directory-gallery]")).toHaveCount(10);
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

  test("direct exhibit links, breadcrumbs, and browser back/forward", async ({ page }) => {
    await page.goto("/galleries/hall-of-intelligence/memory-chamber");
    await expect(page.locator("#exhibit-title")).toHaveText("The Memory Chamber");
    await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "The Hall of Intelligence" }).click();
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

  test("story scene can be skipped and replayed; never blocks exhibits", async ({ page }) => {
    await page.goto("/galleries/engine-room");
    await expect(page.getByRole("link", { name: /^Exhibit 1:/ })).toBeVisible();
    await page.getByRole("button", { name: "Skip scene" }).click();
    await page.getByRole("button", { name: "Close scene" }).click();
    await expect(page.getByRole("button", { name: "Replay scene" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("button", { name: "Replay scene" })).toBeVisible();
    await page.getByRole("button", { name: "Replay scene" }).click();
    await expect(page.getByRole("button", { name: "Continue" })).toBeVisible();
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
