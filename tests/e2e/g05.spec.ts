import { expect, test, type Page } from "@playwright/test";
import { escape, expectExhibitComplete, expectNotComplete, openExhibit } from "./helpers";

const G = "builders-workshop";
const btn = (page: Page, name: string | RegExp) => page.getByRole("button", { name });

test.describe("Gallery 05 — The Builder's Workshop", () => {
  test("e1 Explore, Plan, Code, Commit: wrong scope, wrong plan and bad test choice are rejected; the right path completes", async ({ page }) => {
    await openExhibit(page, G, "explore-plan-code-commit");
    const relevant = ["app/requests/new.tsx", "models/machine.ts", "services/notify.ts", "tests/requests.test.ts"];
    for (const f of [...relevant, "billing/invoice.ts"]) await btn(page, new RegExp(`^${escape(f)}`)).click();
    await btn(page, "Share these files with Atlas").click();
    await expect(page.getByText("Not quite the right files", { exact: true })).toBeVisible();
    await btn(page, /^billing\/invoice\.ts/).click();
    await btn(page, "Share these files with Atlas").click();
    await expect(page.getByText("Good scope", { exact: true })).toBeVisible();
    await btn(page, "Go to Plan").click();

    await btn(page, "Approve the plan").click();
    await expect(page.getByText("Plan not approved", { exact: true })).toBeVisible();
    await btn(page, "Flag step 3").click();
    await btn(page, "Approve the plan").click();
    await expect(page.getByText("Plan approved", { exact: true })).toBeVisible();
    await btn(page, "Go to Code").click();

    await btn(page, "Let Atlas implement the plan").click();
    await expect(page.getByText("Change made", { exact: true })).toBeVisible();
    await btn(page, "Go to Test").click();

    await btn(page, "Delete the failing test").click();
    await expect(page.getByText("That would hide the problem", { exact: true })).toBeVisible();
    await expectNotComplete(page);
    await btn(page, "Send it back to Atlas with the failure").click();
    await expect(page.getByText("Fixed and re-run", { exact: true })).toBeVisible();
    await btn(page, "Go to Commit").click();

    await btn(page, "Fix everything").click();
    await expect(page.getByText("Ask for a better message", { exact: true })).toBeVisible();
    await expectNotComplete(page);
    await btn(page, /^Add mobile maintenance requests/).click();
    await expect(page.getByText("Committed", { exact: true })).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e2 Permission Gate: approving the delete is authorised damage; denying in a second mode completes", async ({ page }) => {
    await openExhibit(page, G, "permission-gate");
    await btn(page, "Run the task").click();
    const asks = page.getByRole("group", { name: /^Atlas asks/ });
    for (let i = 0; i < 5; i++) await asks.getByRole("button", { name: "Approve" }).click();
    await expect(page.getByText("Damage done — and it was authorised", { exact: true })).toBeVisible();
    await expectNotComplete(page);

    await page.getByRole("radiogroup", { name: "Permission mode" }).getByRole("radio", { name: /^Auto/ }).click();
    await btn(page, "Run the task").click();
    await page.getByRole("group", { name: /^Atlas asks: Delete folder/ }).getByRole("button", { name: "Deny" }).click();
    await page.getByRole("group", { name: /^Atlas asks: Push/ }).getByRole("button", { name: "Deny" }).click();
    await expect(page.getByText("Run complete in Auto mode", { exact: true })).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e3 Memory Board: noise is called out; a clean board plus compact and clear completes", async ({ page }) => {
    await openExhibit(page, G, "memory-board");
    await btn(page, /^Pin: Paste of last Tuesday/).click();
    await expect(page.getByText("The board has noise on it", { exact: true })).toBeVisible();
    await btn(page, /^Unpin: Paste of last Tuesday/).click();
    for (const prefix of ["Run `npm test`", "TypeScript strict", "Architecture:", "Safety-critical", "Commit messages:"]) {
      await btn(page, new RegExp(`^Pin: ${escape(prefix)}`)).click();
    }
    await btn(page, /^Discard: Write good, clean code/).click();
    await expect(page.getByText("A clean board", { exact: true })).toBeVisible();
    await expectNotComplete(page);

    for (let i = 0; i < 4; i++) await btn(page, "Keep working").click();
    await expect(page.getByText("The session is getting crowded", { exact: true })).toBeVisible();
    await btn(page, "/context").click();
    await expect(page.getByText(/^Context: \d+% used$/)).toBeVisible();
    await btn(page, "/compact").click();
    await expect(page.getByText("Compacted", { exact: true })).toBeVisible();
    await expectNotComplete(page);
    await btn(page, "/clear").click();
    await expect(page.getByText("Fresh session", { exact: true })).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e4 Repair Workshop: rewinding the feature is wrong; flags, rewind and matches complete", async ({ page }) => {
    await openExhibit(page, G, "repair-workshop");
    await btn(page, /\/diff · inspect the changes/).click();
    await btn(page, /\/code-review · ask an independent reviewer/).click();
    await btn(page, "Flag change to config/production.env").click();
    await btn(page, "Flag change to tests/invoice.test.ts").click();
    await expect(page.getByText("2 of 2 problems flagged", { exact: true })).toBeVisible();
    await btn(page, "Rewind change to src/export/invoice.ts").click();
    await expect(page.getByText("Wrong change", { exact: true })).toBeVisible();
    await btn(page, "Rewind change to config/production.env").click();
    await expect(page.getByText("Change rewound", { exact: true })).toBeVisible();

    const answers = ["Subagent", "Skill", "MCP server", "Skill"];
    for (const [i, a] of answers.entries()) {
      await page.getByRole("radiogroup", { name: `Situation ${i + 1}` }).getByRole("radio", { name: a, exact: true }).click();
    }
    await btn(page, "Check matches").click();
    await expect(page.getByText("Some matches are off", { exact: true })).toBeVisible();
    await expectNotComplete(page);
    await page.getByRole("radiogroup", { name: "Situation 4" }).getByRole("radio", { name: "Hook", exact: true }).click();
    await btn(page, "Check matches").click();
    await expect(page.getByText("All four matched", { exact: true })).toBeVisible();
    await expectExhibitComplete(page);
  });
});
