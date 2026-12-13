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
    await openExhibit(page, "hall-of-intelligence", "two-kinds-of-intelligence");
    const sorts: Array<[string, string]> = [
      ["Payment fraud detection", "Predictive AI"],
      ["Inbox spam filter", "Predictive AI"],
      ["Spare-parts recommendations", "Predictive AI"],
      ["Motor failure forecast", "Predictive AI"],
      ["Customer newsletter writer", "Generative AI"],
      ["Dashboard code generator", "Generative AI"],
    ];
    for (const [item, bin] of sorts) {
      await page.getByRole("button", { name: new RegExp(`^${item}`) }).focus();
      await page.keyboard.press("Enter");
      await page.getByRole("button", { name: `Place ${item} in ${bin}` }).focus();
      await page.keyboard.press("Enter");
    }
    await page.getByRole("button", { name: "Check my sorting" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Four predict, two create.")).toBeVisible();
    // Radio groups support arrow keys.
    const audience = page.getByRole("radiogroup", { name: "Audience" });
    await audience.getByRole("radio", { name: "Engineers" }).focus();
    for (let i = 0; i < 3; i++) {
      await page.getByRole("button", { name: "Generate" }).focus();
      await page.keyboard.press("Enter");
      await page.getByRole("radiogroup", { name: i % 2 ? "Tone" : "Audience" }).getByRole("radio", { checked: true }).focus();
      await page.keyboard.press("ArrowRight");
    }
    await expect(page.getByText("Exhibit complete", { exact: true })).toBeVisible();
  });

  test("deeper layer is collapsed by default and toggles with aria-expanded", async ({ page }) => {
    await openExhibit(page, "hall-of-intelligence", "prediction-machine");
    await page.getByRole("button", { name: "Show the explanation now" }).click();
    const toggle = page.getByRole("button", { name: /Deeper understanding/ });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("Next-token prediction", { exact: true })).toBeVisible();
  });

  test("reduced motion: entrance navigates without the door animation", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/");
    await page.getByRole("button", { name: "Step inside" }).click();
    await expect(page).toHaveURL(/hall-of-intelligence$/, { timeout: 2_000 });
    const duration = await page.evaluate(() => getComputedStyle(document.querySelector(".animate-rise") ?? document.body).animationDuration);
    expect(parseFloat(duration)).toBeLessThan(0.01); // animations collapse to ~0 under reduced motion
    await ctx.close();
  });

  test("every interactive control on an exhibit page has an accessible name", async ({ page }) => {
    await openExhibit(page, "hall-of-intelligence", "memory-chamber");
    const unnamed = await page.evaluate(() =>
      [...document.querySelectorAll("button, a[href], input, [role=radio], [role=switch], [role=tab]")]
        .filter((el) => !(el as HTMLElement).innerText?.trim() && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby") && !(el as HTMLInputElement).labels?.length)
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(unnamed).toEqual([]);
  });
});
