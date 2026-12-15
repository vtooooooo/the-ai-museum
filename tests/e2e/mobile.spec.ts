import { expect, test } from "@playwright/test";
import { openExhibit } from "./helpers";

test.describe("Mobile", () => {
  test("header navigation and map work on a phone", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Map" }).tap();
    await expect(page).toHaveURL(/\/map$/);
    await page.locator('[data-map-room="g04"]').tap();
    await expect(page.getByRole("heading", { level: 1, name: "Eat Breakfast" })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("an exhibit can be completed with touch", async ({ page }) => {
    await openExhibit(page, "/galleries/get-ready/whats-in-your-wardrobe");
    for (const [type, colour] of [["T-shirts", "Black t-shirt"], ["Shorts", "Grey shorts"], ["Shoes", "White shoes"]]) {
      await page.getByRole("button", { name: type, exact: true }).tap();
      await page.getByRole("button", { name: colour, exact: true }).tap();
    }
    await page.getByRole("button", { name: "Catalogue my wardrobe" }).tap();
    await expect(page.locator("[data-learn]")).toBeVisible();
    await page.locator("[data-next]").tap();
    await expect(page.getByText("2 of 4")).toBeVisible();
    await page.getByRole("button", { name: "Choose my outfit" }).tap();
    // Only clothes you own, in your colours.
    await expect(page.locator('[data-mannequin] [data-piece="top"]')).toHaveAttribute("data-color", "black");
    await expect(page.locator('[data-mannequin] [data-piece="bottom"]')).toHaveAttribute("data-type", "shorts");
  });

  test("no page scrolls horizontally", async ({ page }) => {
    for (const p of ["/", "/map", "/passport", "/about", "/galleries/wake-up", "/galleries/play-a-game/play-normally", "/galleries/wake-up/badge", "/galleries/fix-a-problem"]) {
      await page.goto(p);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, p).toBeLessThanOrEqual(1);
    }
  });

  test("every gallery and exhibit fits the phone width", async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto("/map");
    const galleries = await page.locator("a[data-map-room]").evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute("href") ?? ""))]);
    expect(galleries).toHaveLength(10);
    for (const g of galleries.filter((p) => /^\/galleries\/[^/]+$/.test(p))) {
      await page.goto(g);
      const exhibits = await page.getByRole("link", { name: /^Exhibit [1-4]:/ }).evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).pathname));
      expect(exhibits, g).toHaveLength(4);
      for (const p of [g, ...exhibits]) {
        if (p !== g) await page.goto(p);
        await expect(page.locator("main")).toBeVisible();
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, p).toBeLessThanOrEqual(1);
      }
    }
  });

  test("header navigation fits a 320px screen", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");
    for (const name of ["Map", "Passport", "About"]) {
      const box = await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name, exact: true }).boundingBox();
      expect(box, name).not.toBeNull();
      expect(box!.x + box!.width, name).toBeLessThanOrEqual(320);
    }
  });
});
