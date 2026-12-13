import { expect, test, type Page } from "@playwright/test";
import { expectExhibitComplete, expectNotComplete, openExhibit, place } from "./helpers";
import { RULES } from "../../src/sim/g06/hooks";
import { JOBS, MECHANISMS } from "../../src/sim/g06/scheduler";
import { COMPONENTS, PURPOSES } from "../../src/sim/g06/verification";

const G = "mission-control";
const btn = (page: Page, name: string | RegExp) => page.getByRole("button", { name });
const radio = (page: Page, group: string, name: RegExp | string, exact = false) =>
  page.getByRole("radiogroup", { name: group }).getByRole("radio", { name, exact });

test.describe("Gallery 06 — Mission Control", () => {
  test("e1 Autonomy Console: stalled and falsely-fixed runs don't count; a verified run plus the distinction completes", async ({ page }) => {
    await openExhibit(page, G, "autonomy-console");
    await btn(page, "Start the overnight run").click();
    await expect(page.getByText("Stalled overnight", { exact: true })).toBeVisible();

    await radio(page, "Permission mode", /^Auto/).click();
    await btn(page, "Start the overnight run").click();
    await expect(page.getByText("“Fixed” — but not really", { exact: true })).toBeVisible();
    await radio(page, DISTINCTION_Q, /^The change was correct/).click();
    await btn(page, "Check answer").click();
    await expect(page.getByText("Not quite", { exact: true })).toBeVisible();
    await radio(page, DISTINCTION_Q, /^Only that it was judged safe/).click();
    await btn(page, "Check answer").click();
    await expect(page.getByText("Allowed ≠ correct", { exact: true })).toBeVisible();
    await expectNotComplete(page);

    await radio(page, "Goal", /^Measurable goal/).click();
    await btn(page, "Start the overnight run").click();
    await expect(page.getByText("Verified fix", { exact: true })).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e2 Safety Checkpoint: a rule on the wrong event is caught; correct wiring plus both replays completes", async ({ page }) => {
    await openExhibit(page, G, "safety-checkpoint");
    for (const r of RULES) await place(page, r.text, r.id === "block" ? "PostToolUse" : r.accepts[0]!);
    await btn(page, "Check the wiring").click();
    await expect(page.getByText(`4 of ${RULES.length} on the right event`, { exact: true })).toBeVisible();
    await place(page, RULES.find((r) => r.id === "block")!.text, "PreToolUse");
    await btn(page, "Check the wiring").click();
    await expect(page.getByText("Wired correctly", { exact: true })).toBeVisible();
    await expectNotComplete(page);

    await btn(page, "Replay with the CLAUDE.md instruction only").click();
    await expect(page.getByText("Probabilistic: missed this time", { exact: true })).toBeVisible();
    await expectNotComplete(page);
    await btn(page, "Replay with a PreToolUse hook").click();
    await expect(page.getByText("Deterministic: blocked", { exact: true })).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e3 Automation Scheduler: a wrong match blocks the simulation; all correct plus the week completes", async ({ page }) => {
    await openExhibit(page, G, "automation-scheduler");
    for (const [i, j] of JOBS.entries()) {
      const pick = i === 0 ? MECHANISMS.github.name : MECHANISMS[j.answer].name;
      await radio(page, `Job ${i + 1}`, pick, true).click();
    }
    await btn(page, "Check assignments").click();
    await expect(page.getByText(`4 of ${JOBS.length} matched`, { exact: true })).toBeVisible();
    await expect(btn(page, "Simulate the week")).toBeDisabled();
    await radio(page, "Job 1", MECHANISMS.scheduled.name, true).click();
    await btn(page, "Check assignments").click();
    await expect(page.getByText("Every job has the right starting point", { exact: true })).toBeVisible();
    await expectNotComplete(page);
    await btn(page, "Simulate the week").click();
    await expect(page.getByRole("img", { name: /^Timeline:/ })).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e4 Verification Center: a decoy finding is rejected; real findings and the purpose map complete", async ({ page }) => {
    await openExhibit(page, G, "verification-center");
    await btn(page, "Flag: - expect(invoiceTotal(sample)).toBe(1240.50)").click();
    await btn(page, "Flag: + expect(invoiceTotal(sample)).toBeDefined()").click();
    await btn(page, /^File findings/).click();
    await expect(page.getByText("Some findings aren't problems", { exact: true })).toBeVisible();
    await btn(page, "Flag: - expect(invoiceTotal(sample)).toBe(1240.50)").click();
    await page.getByRole("tab", { name: /^Test log/ }).click();
    await btn(page, "Flag: Filter: --only invoice-smoke").click();
    await page.getByRole("tab", { name: /^Plugin configuration/ }).click();
    await btn(page, /^Flag: hooks\.SessionStart/).click();
    await btn(page, /^File findings/).click();
    await expect(page.getByText("3 of 4 problems found", { exact: true })).toBeVisible();
    await expectNotComplete(page);

    for (const p of PURPOSES) {
      const value = p.component === "hooks" ? "permissions" : p.component === "permissions" ? "hooks" : p.component;
      await page.getByLabel(p.purpose, { exact: true }).selectOption({ label: COMPONENTS[value] });
    }
    await btn(page, "Check the map").click();
    await expect(page.getByText(`7 of ${PURPOSES.length} correct`, { exact: true })).toBeVisible();
    await page.getByLabel("Rules Claude cannot simply choose to skip", { exact: true }).selectOption({ label: "Hooks" });
    await page.getByLabel("What Claude is authorised to do", { exact: true }).selectOption({ label: "Permission modes" });
    await btn(page, "Check the map").click();
    await expect(page.getByText("Nine pieces, nine jobs", { exact: true })).toBeVisible();
    await expectExhibitComplete(page);
  });
});

const DISTINCTION_Q = "In the vague-goal run, Auto mode allowed the timeout-and-retry change. What does that tell you?";
