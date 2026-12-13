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
});
