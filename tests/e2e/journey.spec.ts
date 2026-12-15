import { expect, test } from "@playwright/test";
import { ask, completeExhibit, lastReply, openExhibit, readDay, readProgress } from "./helpers";

test.describe("A whole day", () => {
  test("all forty activities by Next buttons alone: each builds on the last, ten badges, a personal finale, and it all survives a reload", async ({ page }) => {
    test.setTimeout(300_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

    await page.goto("/");
    await page.getByRole("link", { name: "Start your day · 6:00 AM" }).click();
    for (let g = 1; g <= 10; g++) {
      const gid = `g${String(g).padStart(2, "0")}`;
      await expect(page.locator("[data-goal]")).not.toBeEmpty();
      await page.getByRole("main").getByRole("link", { name: "Start", exact: true }).click();
      for (let e = 1; e <= 4; e++) {
        await expect(page.getByText(`${e} of 4`)).toBeVisible();
        await expect(page.locator('[aria-label="Activity"] [aria-busy="true"]')).toHaveCount(0);
        await expect(page.locator("[data-learn]")).toHaveCount(0); // the takeaway comes after doing it
        await completeExhibit(page, `${gid}-e${e}`);
        if (e === 3) {
          const p = await readProgress(page);
          expect(Object.keys(p.exhibits).filter((k: string) => k.startsWith(gid) && p.exhibits[k].completedAt)).toHaveLength(3);
          expect(p.galleries[gid]?.stampedAt).toBeUndefined();
        }
        await page.locator("[data-next]").click();
      }
      await expect(page.locator(`[data-badge="${gid}"]`)).toHaveAttribute("data-earned", "true");
      if (g < 10) await page.getByRole("main").getByRole("link", { name: /^Next: / }).click();
    }

    // Cross-gallery connections, read from the saved day.
    const d = await readDay(page);
    expect(d.g02.minutes).toBeGreaterThan(0);
    expect(d.g05.tasks.some((t: { title: string }) => t.title === "Start work at 9:30 AM")).toBe(true); // from your morning
    expect(d.g06.tasks.map((t: { id: number }) => t.id)).toEqual(expect.arrayContaining(d.g05.tasks.map((t: { id: number }) => t.id)));
    expect(d.g07.inventory).not.toEqual(d.g04.inventory); // groceries were bought after breakfast used things up
    expect(d.g08.saved).toBe(true);
    expect(d.g09.r1.moves).toBeGreaterThan(0);

    await expect(page.getByText("You lived a whole day with AI.")).toBeVisible();
    const recap = page.locator("[data-day-recap] li");
    await expect(recap).toHaveCount(9);
    await expect(recap.filter({ hasText: "6:00 AM" })).toContainText("work at 9:30 AM");
    await page.getByRole("link", { name: "See your passport" }).click();
    await expect(page.getByTestId("passport-exhibits")).toHaveText("40 / 40");
    await expect(page.getByTestId("passport-stamps")).toHaveText("10 / 10");
    await page.reload();
    await expect(page.getByTestId("passport-stamps")).toHaveText("10 / 10");
    await openExhibit(page, "/galleries/get-ready-to-sleep/tomorrow-starts-here");
    await expect(page.locator("[data-learn]")).toBeVisible(); // a finished exhibit shows its takeaway on return
    expect(errors).toEqual([]);
  });

  test("a badge needs all four activities done", async ({ page }) => {
    for (let e = 1; e <= 3; e++) {
      await openExhibit(page, ["/galleries/eat-breakfast/whats-for-breakfast", "/galleries/eat-breakfast/open-the-fridge", "/galleries/eat-breakfast/were-out-of-something"][e - 1]!);
      await completeExhibit(page, `g04-e${e}`);
      await page.goto("/galleries/eat-breakfast/badge");
      await expect(page.locator('[data-badge="g04"]')).toHaveAttribute("data-earned", "false");
      await expect(page.getByText(`${e} of 4 done. Finish all four to collect this badge.`)).toBeVisible();
    }
    // Opening the last exhibit without doing it earns nothing.
    await openExhibit(page, "/galleries/eat-breakfast/breakfast-is-ready");
    await page.goto("/galleries/eat-breakfast/badge");
    await expect(page.locator('[data-badge="g04"]')).toHaveAttribute("data-earned", "false");
    await openExhibit(page, "/galleries/eat-breakfast/breakfast-is-ready");
    await completeExhibit(page, "g04-e4");
    await page.locator("[data-next]").click();
    await expect(page).toHaveURL(/eat-breakfast\/badge$/);
    await expect(page.locator('[data-badge="g04"]')).toHaveAttribute("data-earned", "true");
    await page.goto("/passport");
    await expect(page.locator('[data-stamp="g04"]')).toHaveAttribute("data-earned", "true");
  });
});

test.describe("Simulations respond to what you do", () => {
  test("free text: it asks when it doesn't understand, and uses the details you give", async ({ page }) => {
    await openExhibit(page, "/galleries/wake-up/good-morning");
    await ask(page, "tell me a joke");
    await expect(lastReply(page)).toContainText(/plan|morning/i);
    await expect(page.locator("[data-block]")).toHaveCount(0);
    await expect(page.locator("[data-learn]")).toHaveCount(0);
    await ask(page, "Plan my morning, I wake up at 5:30 and start work at 8:30");
    await expect(page.locator("[data-block]").first()).toContainText("5:30 AM");
    await expect(page.locator("[data-learn]")).toBeVisible();

    await openExhibit(page, "/galleries/eat-breakfast/open-the-fridge");
    await ask(page, "3 eggs, 2 slices of bread and some kryptonite");
    await expect(page.locator('[data-item="eggs"]')).toHaveAttribute("data-qty", "3");
    await expect(lastReply(page)).toContainText(/kryptonite/i);
  });

  test("the workout uses the free time from your morning", async ({ page }) => {
    await openExhibit(page, "/galleries/wake-up/good-morning");
    await completeExhibit(page, "g01-e1");
    const minutes = (await readDay(page)).g01.first.blocks.find((b: { id: string }) => b.id === "workout").minutes;
    await openExhibit(page, "/galleries/work-out/make-it-personal");
    await expect(page.getByText(`${minutes} min`, { exact: true })).toBeVisible();
    await expect(page.getByText("From your morning schedule")).toBeVisible();
  });

  test("the task app's bug is real, the fix keeps your tasks, and the check catches the bug in a copy", async ({ page }) => {
    await openExhibit(page, "/galleries/fix-a-problem/something-broke");
    const first = page.getByRole("checkbox", { name: /^Done: / }).first();
    await first.click();
    await expect(first).toHaveAttribute("aria-checked", "true");
    await page.locator("[data-refresh]").click();
    await expect(page.getByRole("checkbox", { name: /^Done: / }).first()).toHaveAttribute("aria-checked", "false");
    await openExhibit(page, "/galleries/fix-a-problem/fix-it-safely");
    await page.getByRole("button", { name: "Apply the fix" }).click();
    await expect(lastReply(page)).toContainText("permission"); // refuses without the needed permission
    await completeExhibit(page, "g06-e3");
    await openExhibit(page, "/galleries/fix-a-problem/never-again");
    await completeExhibit(page, "g06-e4");
    await expect(page.locator("[data-verified]")).toHaveAttribute("data-verified", "true");
    await expect(page.locator("[data-check-live]")).toHaveAttribute("data-check-live", "true");
    await expect(page.locator("[data-check-sandbox]")).toHaveAttribute("data-check-sandbox", "false");
  });

  test("your boundaries change tomorrow's routine", async ({ page }) => {
    await openExhibit(page, "/galleries/get-ready-to-sleep/what-worked-for-you");
    await completeExhibit(page, "g10-e2"); // switches off help during games
    await openExhibit(page, "/galleries/get-ready-to-sleep/set-your-boundaries");
    await completeExhibit(page, "g10-e3"); // no paying for things
    await openExhibit(page, "/galleries/get-ready-to-sleep/tomorrow-starts-here");
    await expect(page.locator('[data-line="game"]')).toHaveAttribute("data-mode", "you");
    await expect(page.locator('[data-line="travel"]')).toHaveAttribute("data-mode", "you");
    await expect(page.locator('[data-line="travel"]')).toContainText("paying for things");
    await expect(page.locator('[data-line="morning"]')).toHaveAttribute("data-mode", "approve");
  });

  test("the maze measures what you really did", async ({ page }) => {
    await openExhibit(page, "/galleries/play-a-game/play-normally");
    await page.getByRole("button", { name: "Move right" }).click().catch(() => {});
    await completeExhibit(page, "g09-e1");
    const r1 = (await readDay(page)).g09.r1;
    expect(r1.moves).toBeGreaterThanOrEqual(r1.optimal);
    expect(r1.hints).toBe(0);
  });
});
