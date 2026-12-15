import { expect, test } from "@playwright/test";
import { ask, openExhibit } from "./helpers";

test.describe("Accessibility & motion", () => {
  test("skip link moves focus to the main content", async ({ page }) => {
    await page.goto("/map");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });

  test("an exhibit can be done with the keyboard alone", async ({ page }) => {
    await openExhibit(page, "/galleries/work-out/share-the-work");
    await page.getByRole("radio", { name: "Let AI plan it" }).focus();
    await page.keyboard.press("Space");
    await expect(page.getByRole("radio", { name: "Let AI plan it" })).toHaveAttribute("aria-checked", "true");
    await page.getByRole("button", { name: "Decide", exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("[data-learn]")).toContainText("Delegation");
    await expect(page.locator("[data-next]")).toBeVisible();
    await page.locator("[data-next]").focus();
    await expect(page.locator("[data-next]")).toBeFocused();
  });

  test("deeper layer is collapsed by default and toggles with aria-expanded", async ({ page }) => {
    await openExhibit(page, "/galleries/wake-up/good-morning");
    await ask(page, "Plan my morning");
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
    for (const p of ["/galleries/wake-up/make-it-your-day", "/galleries/get-ready/whats-in-your-wardrobe", "/galleries/fix-a-problem/fix-it-safely", "/galleries/play-a-game/play-normally", "/galleries/get-ready-to-sleep/set-your-boundaries"]) {
    await openExhibit(page, p);
    const unnamed = await page.evaluate(() =>
      [...document.querySelectorAll("button, a[href], input, [role=radio], [role=switch], [role=tab]")]
        .filter((el) => !(el as HTMLElement).innerText?.trim() && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby") && !(el as HTMLInputElement).labels?.length)
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(unnamed, p).toEqual([]);
    }
  });

  test("the maze can be played with arrow keys or the move buttons", async ({ page }) => {
    await openExhibit(page, "/galleries/play-a-game/play-normally");
    const maze = page.locator("[data-maze]");
    await maze.focus();
    // From the corner, down or right is always open.
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowRight");
    await page.getByRole("button", { name: "Move left" }).click();
    expect(Number(await page.locator("[data-moves]").getAttribute("data-moves"))).toBeGreaterThan(0);
  });
});
