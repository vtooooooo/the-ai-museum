import { expect, type Page } from "@playwright/test";

export async function openExhibit(page: Page, gallery: string, exhibit: string) {
  await page.goto(`/galleries/${gallery}/${exhibit}`);
  await expect(page.locator("#exhibit-title")).toBeVisible();
  // Every exhibit must declare itself a simulation.
  await expect(page.locator('[data-sim-label="simulation"]').first()).toBeVisible();
  // Wait for the dynamically loaded exhibit stage to hydrate.
  await expect(page.getByRole("region", { name: "Interactive exhibit" })).toBeVisible();
}

/** The shell's completion banner and the unlocked revelation. */
export async function expectExhibitComplete(page: Page) {
  await expect(page.getByText("Exhibit complete", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Show the explanation now" })).toHaveCount(0);
}

export async function expectNotComplete(page: Page) {
  await expect(page.getByText("Exhibit complete", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Show the explanation now" })).toBeVisible();
}

export async function readProgress(page: Page) {
  return page.evaluate(() => JSON.parse(window.localStorage.getItem("ai-museum:progress") ?? "null"));
}

/** Use the SortBoard's keyboard/touch path: select the item, then the bin's place button. */
export async function place(page: Page, itemName: string, binName: string) {
  await page.getByRole("button", { name: new RegExp(`^${escape(itemName)}`) }).first().click();
  await page.getByRole("button", { name: `Place ${itemName} in ${binName}` }).click();
}

export function escape(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
