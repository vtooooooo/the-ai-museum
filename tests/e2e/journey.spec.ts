import { expect, test } from "@playwright/test";
import { completeActivity, readProgress } from "./helpers";

test.describe("A whole day", () => {
  test("all forty exhibits by Next buttons alone, ten badges, the finale, and progress that survives a reload", async ({ page }) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

    await page.goto("/");
    await page.getByRole("link", { name: "Start your day · 6:00 AM" }).click();
    let n = 0;
    for (let g = 1; g <= 10; g++) {
      await page.getByRole("main").getByRole("link", { name: "Start", exact: true }).click();
      for (let e = 1; e <= 4; e++) {
        await expect(page.getByText(`${e} of 4`)).toBeVisible();
        await completeActivity(page, n++ % 2 ? "imperfect" : "best");
        const learn = page.locator("[data-learn]");
        await expect(learn).not.toBeEmpty();
        if (e === 3 && g === 1) {
          // Not yet: three of four is not a badge.
          const p = await readProgress(page);
          expect(Object.keys(p.exhibits).filter((k: string) => k.startsWith("g01") && p.exhibits[k].completedAt)).toHaveLength(3);
        }
        await page.locator("[data-next]").click();
      }
      const id = `g${String(g).padStart(2, "0")}`;
      await expect(page.locator(`[data-badge="${id}"]`)).toHaveAttribute("data-earned", "true");
      await expect(page.getByText("Badge collected", { exact: true })).toBeVisible();
      if (g < 10) await page.getByRole("main").getByRole("link", { name: /^Next: / }).click();
    }
    await expect(page.getByText("You lived a whole day with AI.")).toBeVisible();
    await page.getByRole("link", { name: "See your passport" }).click();
    await expect(page.getByTestId("passport-exhibits")).toHaveText("40 / 40");
    await expect(page.getByTestId("passport-stamps")).toHaveText("10 / 10");
    await page.reload();
    await expect(page.getByTestId("passport-stamps")).toHaveText("10 / 10");
    expect(errors).toEqual([]);
  });

  test("a badge needs exactly four exhibits, whatever the answers", async ({ page }) => {
    await page.goto("/galleries/eat-breakfast");
    for (let e = 1; e <= 3; e++) {
      await page.getByRole("link", { name: new RegExp(`^Exhibit ${e}:`) }).click();
      await completeActivity(page, "imperfect");
      await page.goto("/galleries/eat-breakfast/badge");
      await expect(page.locator('[data-badge="g04"]')).toHaveAttribute("data-earned", "false");
      await expect(page.getByText(`${e} of 4 done. Finish all four to collect this badge.`)).toBeVisible();
      await page.goto("/galleries/eat-breakfast");
    }
    await page.getByRole("link", { name: /^Exhibit 4:/ }).click();
    await completeActivity(page, "imperfect");
    await page.locator("[data-next]").click();
    await expect(page).toHaveURL(/eat-breakfast\/badge$/);
    await expect(page.locator('[data-badge="g04"]')).toHaveAttribute("data-earned", "true");
    await page.goto("/passport");
    await expect(page.locator('[data-stamp="g04"]')).toHaveAttribute("data-earned", "true");
  });

  test("any gallery can be visited first, out of order", async ({ page }) => {
    await page.goto("/galleries/play-a-game/did-it-help");
    await expect(page.getByText("3 of 4")).toBeVisible();
    await completeActivity(page, "best");
    await page.goto("/map");
    await expect(page.locator('[data-map-room="g09"]')).toHaveAttribute("data-status", "in-progress");
  });
});
