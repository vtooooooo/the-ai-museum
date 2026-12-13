import { expect, test } from "@playwright/test";
import { expectExhibitComplete, openExhibit } from "./helpers";

test.describe("Mobile", () => {
  test("header navigation and map work on a phone", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Map" }).tap();
    await expect(page).toHaveURL(/\/map$/);
    await page.locator('[data-directory-gallery="g04"]').tap();
    await expect(page.getByRole("heading", { level: 1, name: "The Agent Laboratory" })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test("an exhibit can be completed with touch", async ({ page }) => {
    await openExhibit(page, "hall-of-intelligence", "prediction-machine");
    for (const t of [/^ready/, /^for/, /^testing\./]) await page.getByRole("button", { name: t }).tap();
    await page.getByRole("button", { name: "Build another sentence" }).tap();
    for (const t of [/^delayed/, /^by/, /^two weeks\./]) await page.getByRole("button", { name: t }).tap();
    await page.getByRole("button", { name: /After pretraining only/ }).tap();
    await page.getByRole("button", { name: /After fine-tuning/ }).tap();
    await expectExhibitComplete(page);
  });

  test("no page scrolls horizontally", async ({ page }) => {
    for (const p of ["/", "/map", "/passport", "/about", "/galleries/hall-of-intelligence", "/galleries/hall-of-intelligence/memory-chamber", "/galleries/hall-of-intelligence/confidence-trap"]) {
      await page.goto(p);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, p).toBeLessThanOrEqual(1);
    }
  });

  test("every gallery and exhibit fits the phone width", async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto("/map");
    const galleries = await page.locator("a[data-directory-gallery]").evaluateAll((as) => [...new Set(as.map((a) => (a as HTMLAnchorElement).pathname))]);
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
