import { expect, type Page } from "@playwright/test";

export async function openExhibit(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("#exhibit-title")).toBeVisible();
  await expect(page.locator("[data-activity]")).toBeVisible();
}

/**
 * Finish whatever activity is on screen, through its buttons only (the keyboard/touch path).
 * `best` picks the hoped-for answers; otherwise it makes a different, imperfect attempt —
 * which must still complete the exhibit (no perfect answers required).
 */
export async function completeActivity(page: Page, mode: "best" | "imperfect" = "best") {
  const root = page.locator("[data-activity]");
  const kind = await root.getAttribute("data-activity");
  const check = () => root.getByRole("button", { name: "Check", exact: true }).click();
  switch (kind) {
    case "choose":
    case "scale":
      await root.locator(mode === "best" ? '[data-verdict="best"]' : '[data-verdict]:not([data-verdict="best"])').first().click();
      break;
    case "steps":
      while ((await page.locator("[data-learn]").count()) === 0) {
        await root.locator(`[data-verdict${mode === "best" ? '="best"' : ""}]:enabled`).last().click();
      }
      break;
    case "pickMany": {
      const sel = mode === "best" ? '[data-correct="true"]' : "[data-item]";
      for (const b of await root.locator(sel).all()) await b.click();
      await check();
      break;
    }
    case "order":
      if (mode === "imperfect") await root.getByRole("button", { name: /^Move down/ }).first().click();
      await check();
      break;
    case "sort":
      for (const row of await root.locator("[data-item]").all()) {
        await row.locator(mode === "best" ? '[data-correct="true"]' : "[data-group]").first().click();
      }
      await check();
      break;
    case "match": {
      const lefts = await root.locator("[data-left]").all();
      const ids = await Promise.all(lefts.map((l) => l.getAttribute("data-left")));
      for (const [i, l] of lefts.entries()) {
        await l.click();
        const target = mode === "best" ? ids[i]! : ids[(i + 1) % ids.length]!;
        await root.locator(`[data-right="${target}"]`).click();
      }
      await check();
      break;
    }
    case "spot":
      if (mode === "imperfect") {
        for (const p of (await root.locator('[data-mistake="false"]').all()).slice(0, 2)) await p.click();
      } else await root.locator('[data-mistake="true"]').click();
      break;
    default:
      throw new Error(`Unknown activity kind: ${kind}`);
  }
  await expect(page.locator("[data-learn]")).toBeVisible();
}

export async function readProgress(page: Page) {
  return page.evaluate(() => JSON.parse(window.localStorage.getItem("ai-museum:progress") ?? "null"));
}
