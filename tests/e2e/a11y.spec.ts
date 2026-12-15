import { expect, test } from "@playwright/test";
import { openExhibit } from "./helpers";

test.describe("Accessibility & motion", () => {
  test("skip link moves focus to the main content", async ({ page }) => {
    await page.goto("/map");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });

  test("a sorting exhibit can be completed with the keyboard alone", async ({ page }) => {
    await openExhibit(page, "/galleries/wake-up/predict-or-create");
    const sorts: Array<[string, string]> = [
      ["Moving junk email to spam", "Sorts or predicts"],
      ["Chance of rain today", "Sorts or predicts"],
      ["A birthday poem for a friend", "Creates something new"],
      ["A picture of a cat in space", "Creates something new"],
      ["Which song to play next", "Sorts or predicts"],
    ];
    for (const [item, group] of sorts) {
      await page.getByRole("radiogroup", { name: item }).getByRole("radio", { name: group }).focus();
      await page.keyboard.press("Space");
      await expect(page.getByRole("radiogroup", { name: item }).getByRole("radio", { name: group })).toHaveAttribute("aria-checked", "true");
    }
    await page.getByRole("button", { name: "Check", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("[data-learn]")).toContainText("Generative AI");
    await expect(page.locator("[data-next]")).toBeVisible();
    await page.locator("[data-next]").focus();
    await expect(page.locator("[data-next]")).toBeFocused();
  });

  test("deeper layer is collapsed by default and toggles with aria-expanded", async ({ page }) => {
    await openExhibit(page, "/galleries/wake-up/guess-the-missing-word");
    await page.getByRole("button", { name: "teeth" }).click();
    const toggle = page.getByRole("button", { name: /Go deeper/ });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  test("reduced motion: entrance navigates without the door animation", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await page.getByRole("button", { name: "Step inside" }).click();
    await expect(page).toHaveURL(/wake-up$/, { timeout: 2_000 });
    const duration = await page.evaluate(() => getComputedStyle(document.querySelector(".animate-rise") ?? document.body).animationDuration);
    expect(parseFloat(duration)).toBeLessThan(0.01); // animations collapse to ~0 under reduced motion
    await ctx.close();
  });

  test("every interactive control on an exhibit page has an accessible name", async ({ page }) => {
    await openExhibit(page, "/galleries/wake-up/too-much-to-remember");
    const unnamed = await page.evaluate(() =>
      [...document.querySelectorAll("button, a[href], input, [role=radio], [role=switch], [role=tab]")]
        .filter((el) => !(el as HTMLElement).innerText?.trim() && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby") && !(el as HTMLInputElement).labels?.length)
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(unnamed).toEqual([]);
  });
});
