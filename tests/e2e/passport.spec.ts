import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

const KEY = "ai-museum:progress";

function seed() {
  return ({ list, key }: { list: string[]; key: string }) => {
    const t = Date.now();
    const ex: Record<string, unknown> = {};
    for (const id of list) ex[id] = { visitedAt: t, completedAt: t };
    localStorage.setItem(key, JSON.stringify({ version: 2, visitorName: "", galleries: {}, exhibits: ex }));
  };
}
const all = Array.from({ length: 10 }, (_, g) => [1, 2, 3, 4].map((n) => `g${String(g + 1).padStart(2, "0")}-e${n}`)).flat();

test.describe("Explorer passport", () => {
  test("shows ten badges and accurate progress, persisting across reloads", async ({ page }) => {
    await page.goto("/passport");
    await expect(page.locator("[data-stamp]")).toHaveCount(10);
    await expect(page.getByTestId("passport-exhibits")).toHaveText("0 / 40");
    await page.evaluate(seed(), { list: ["g01-e1", "g01-e2", "g01-e3", "g01-e4", "g03-e2"], key: KEY });
    await page.reload();
    await expect(page.getByTestId("passport-exhibits")).toHaveText("5 / 40");
    await expect(page.getByTestId("passport-stamps")).toHaveText("1 / 10");
    await expect(page.locator('[data-stamp="g01"]')).toHaveAttribute("data-earned", "true");
    await expect(page.locator('[data-stamp="g01"]')).toContainText("6:00 AM · Early Riser");
    await expect(page.locator('[data-stamp="g03"]')).toHaveAttribute("data-earned", "false");
    await expect(page.locator('[data-stamp="g03"]')).toContainText("7:30 AM · 1 of 4");
    await expect(page.getByRole("heading", { name: "Exhibit log" })).toHaveCount(0);
    await expect(page.getByTestId("header-progress")).toHaveText("5/40");
    // Exhibit-level progress is still tracked: the gallery lists it, and a done exhibit can be replayed.
    await page.locator('[data-stamp="g01"]').getByRole("link").click();
    await expect(page.getByRole("link", { name: "Badge collected" })).toBeVisible();
    await page.getByRole("link", { name: /^Exhibit 2: .+\. Done$/ }).click();
    await expect(page.locator("[data-learn]")).toBeVisible(); // a finished exhibit keeps its takeaway
    await expect(page.locator('[data-exhibit-step="g01-e2"]')).toHaveAttribute("data-done", "true");
  });

  test("optional name is saved locally and personalises the passport", async ({ page }) => {
    await page.goto("/passport");
    await page.getByLabel(/Your name/).fill("Sam Rivera");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Saved on this device.")).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sam Rivera’s passport");
    await expect(page.getByLabel(/Your name/)).toHaveValue("Sam Rivera");
  });

  test("downloads a PNG journey card, and a completion souvenir once all stamps are collected", async ({ page }) => {
    await page.goto("/passport");
    const [d1] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download journey card" }).click()]);
    expect(d1.suggestedFilename()).toBe("ai-museum-souvenir.png");
    await page.evaluate(seed(), { list: all, key: KEY });
    await page.reload();
    await page.getByLabel(/Your name/).fill("Ada");
    await page.getByRole("button", { name: "Save" }).click();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Your completion souvenir" })).toBeVisible();
    const [d2] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download souvenir" }).click()]);
    expect(d2.suggestedFilename()).toBe("ai-museum-ada-souvenir.png");
    const buf = readFileSync((await d2.path())!);
    expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a"); // PNG signature
    expect(buf.readUInt32BE(16)).toBe(1200); // IHDR width
    expect(buf.readUInt32BE(20)).toBe(630); // IHDR height
    expect(buf.length).toBeGreaterThan(20_000);
    await expect(page.getByText("Souvenir downloaded as a PNG image.")).toBeVisible();
  });

  test("reset requires confirmation and can be cancelled", async ({ page }) => {
    await page.goto("/passport");
    await page.evaluate(seed(), { list: ["g01-e1"], key: KEY });
    await page.reload();
    await page.getByRole("button", { name: "Reset my progress…" }).click();
    const dialog = page.getByRole("dialog", { name: "Reset all progress?" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Keep my progress" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByTestId("passport-exhibits")).toHaveText("1 / 40");
    await page.getByRole("button", { name: "Reset my progress…" }).click();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("passport-exhibits")).toHaveText("1 / 40");
    await page.getByRole("button", { name: "Reset my progress…" }).click();
    await dialog.getByRole("button", { name: "Yes, reset everything" }).click();
    await expect(page.getByTestId("passport-exhibits")).toHaveText("0 / 40");
    await page.reload();
    await expect(page.getByTestId("passport-exhibits")).toHaveText("0 / 40");
  });

  test("corrupted storage is repaired without crashing", async ({ page }) => {
    // Corrupt storage from a script-free page on the same origin, so no app code repairs it early.
    await page.goto("/robots.txt");
    await page.evaluate((k) => localStorage.setItem(k, "{definitely not json"), KEY);
    await page.goto("/passport");
    await expect(page.getByText("We repaired your saved progress")).toBeVisible();
    await expect(page.getByTestId("passport-exhibits")).toHaveText("0 / 40");
    await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ version: 2, exhibits: { "g01-e1": { visitedAt: 1, completedAt: 2 }, "evil-e9": { visitedAt: 1 } }, galleries: [] })), KEY);
    await page.reload();
    await expect(page.getByTestId("passport-exhibits")).toHaveText("1 / 40");
  });

  test("works when storage is unavailable", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } });
    });
    await page.goto("/passport");
    await expect(page.getByText("Progress can't be saved in this browser")).toBeVisible();
    await page.goto("/galleries/wake-up/good-morning");
    await expect(page.locator("#exhibit-title")).toBeVisible();
    await page.locator("[data-ask] input").fill("Plan my morning");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.locator("[data-block]").first()).toBeVisible();
    await expect(page.locator("[data-learn]")).toContainText("generative AI");
  });
});
