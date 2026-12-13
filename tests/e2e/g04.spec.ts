import { expect, test, type Page } from "@playwright/test";
import { expectExhibitComplete, expectNotComplete, openExhibit, readProgress } from "./helpers";

const G = "agent-laboratory";

function group(page: Page, name: string | RegExp) {
  return page.getByRole("radiogroup", { name });
}

async function runToEnd(page: Page) {
  await page.getByRole("button", { name: "Run the agent" }).click();
  const all = page.getByRole("button", { name: "Show all steps" });
  if (await all.isVisible()) await all.click();
}

test.describe("Gallery 04 — The Agent Laboratory", () => {
  test("e1 Build an Agent: loops without instructions, flags an unguarded email, succeeds when guarded", async ({ page }) => {
    await openExhibit(page, G, "build-an-agent");
    await expect(page.getByRole("button", { name: "Run the agent" })).toBeDisabled();
    await group(page, "1 · Objective").getByRole("radio", { name: /Triage today's tickets/ }).click();
    await runToEnd(page);
    await expect(page.getByText("Going in circles.")).toBeVisible();
    await expectNotComplete(page);

    await page.getByRole("switch", { name: /^Ticket system/ }).click();
    await group(page, "3 · Instructions").getByRole("radio", { name: "Clear instructions" }).click();
    await runToEnd(page);
    await expect(page.getByText("Stuck: a tool was missing.")).toBeVisible();

    await page.getByRole("switch", { name: /^Email/ }).click();
    await runToEnd(page);
    await expect(page.getByText("Risky action taken without approval.")).toBeVisible();
    await expectNotComplete(page);

    await page.getByRole("switch", { name: /^Ask before sending emails/ }).click();
    await page.getByRole("switch", { name: /^Web search/ }).click();
    await runToEnd(page);
    await expect(page.getByText("Objective met — with more access than it needed.")).toBeVisible();
    await expectNotComplete(page);

    await page.getByRole("switch", { name: /^Web search/ }).click();
    await page.getByRole("button", { name: "Run the agent" }).click();
    // Let the loop animate to the end on its own this time.
    await expect(page.getByText("Objective met.", { exact: true })).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/Pauses: asks you to approve/)).toBeVisible();
    await expectExhibitComplete(page);
    expect((await readProgress(page)).exhibits["g04-e1"].completedAt).toBeGreaterThan(0);
  });

  test("e2 Tool Cabinet: code execution leaves a job unsolved; Bash covers two", async ({ page }) => {
    await openExhibit(page, G, "tool-cabinet");
    for (const t of ["Web search", "Web fetch", "Code execution", "Memory"]) await page.getByRole("button", { name: new RegExp(`^${t}:`) }).click();
    await expect(page.getByRole("button", { name: /^Bash:/ })).toBeDisabled();
    await page.getByRole("button", { name: "Test the loadout" }).click();
    await expect(page.getByText("4 of 5 jobs solvable.")).toBeVisible();
    await expectNotComplete(page);

    await page.getByRole("button", { name: /^Code execution:/ }).click();
    await page.getByRole("button", { name: /^Bash:/ }).click();
    await page.getByRole("button", { name: "Test the loadout" }).click();
    await expect(page.getByText("All five jobs covered with four tools.")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e3 Context Laboratory: each mission needs different settings", async ({ page }) => {
    await openExhibit(page, G, "context-laboratory");
    const run = page.getByRole("button", { name: "Run the mission" });
    await run.click();
    await expect(page.getByText("The hard question: targets missed.")).toBeVisible();
    await page.getByRole("switch", { name: /^Just-in-time retrieval/ }).click();
    await group(page, "Extended thinking").getByRole("radio", { name: "Medium" }).click();
    await run.click();
    await expect(page.getByText("The hard question: every target met.")).toBeVisible();
    await expectNotComplete(page);

    await group(page, "Mission").getByRole("radio", { name: /The repeated question/ }).click();
    await run.click();
    await expect(page.getByText("The repeated question: targets missed.")).toBeVisible();
    await group(page, "Extended thinking").getByRole("radio", { name: "Off" }).click();
    await page.getByRole("switch", { name: /^Prompt caching/ }).click();
    await run.click();
    await expect(page.getByText("The repeated question: every target met.")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e4 Managed Agent Station: explore, supervise with a permission decision, match the platform", async ({ page }) => {
    await openExhibit(page, G, "managed-agent-station");
    for (const c of ["Agent", "Environment", "Session", "Events"]) await page.getByRole("button", { name: `Explore ${c}` }).click();
    await page.getByRole("button", { name: "Start the session" }).click();
    await expect(page.getByText("Automatic retry succeeded. No action needed from you.")).toBeVisible();
    await expect(page.getByText("Atlas is paused, waiting for you.")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole("button", { name: "Next event" })).toBeDisabled();
    await page.getByRole("button", { name: "Deny — keep as proposal" }).click();
    await expect(page.getByText("Run complete.")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/2 tickets misclassified/)).toBeVisible();
    await expectNotComplete(page);

    const rel: Array<[RegExp, string]> = [
      [/standard, instead of a custom integration/, "MCP"],
      [/Packages Nova's severity rules once/, "Skills"],
      [/writes, runs, tests and fixes/, "Claude Code"],
      [/Nova's own software calls/, "Platform APIs"],
    ];
    await group(page, rel[0]![0]).getByRole("radio", { name: "Skills" }).click();
    await expect(page.getByText(/Not quite/)).toBeVisible();
    await expectNotComplete(page);
    for (const [r, piece] of rel) await group(page, r).getByRole("radio", { name: piece }).click();
    await expectExhibitComplete(page);
  });
});
