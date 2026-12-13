import { expect, test, type Page } from "@playwright/test";
import { escape, expectExhibitComplete, expectNotComplete, openExhibit, readProgress } from "./helpers";

const G = "human-advantage";

const DESK: Array<[string, string]> = [
  ["Reformat 500 supplier invoices", "Atlas alone"],
  ["Write the code for the maintenance dashboard", "Person + Atlas"],
  ["Draft the weekly operations status summary", "Person + Atlas"],
  ["Choose which steel contract Nova signs", "Person + Atlas"],
  ["Decide which technician's role is cut", "A person"],
  ["Send the confidential salary file", "A person"],
  ["Reply to a customer whose operator was injured", "A person"],
  ["Translate the safety manual into Polish", "Person + Atlas"],
];

test.describe("Gallery 02 — The Human Advantage", () => {
  test("e1 Delegation Desk: unsafe delegation is flagged; re-dealing responsibly completes", async ({ page }) => {
    await openExhibit(page, G, "delegation-desk");
    const check = page.getByRole("button", { name: "Check my desk" });
    await expect(check).toBeDisabled();
    // The over-eager delegator: everything to Atlas.
    for (let i = 0; i < DESK.length; i++) await page.getByRole("button", { name: "Deal to Atlas alone" }).click();
    await check.click();
    await expect(page.getByText("5 unsafe placements.")).toBeVisible();
    await expectNotComplete(page);

    // Pick each task back up from the trays and deal it properly.
    for (const [title, tray] of DESK) {
      await page.getByRole("button", { name: new RegExp(`^${escape(title)}.*Select to re-deal`) }).click();
      await page.getByRole("button", { name: `Deal to ${tray}` }).click();
    }
    await check.click();
    await expect(page.getByText("Responsibly delegated — 8 of 8 in the best tray.")).toBeVisible();
    await expectExhibitComplete(page);
    expect((await readProgress(page)).exhibits["g02-e1"].completedAt).toBeGreaterThan(0);
  });

  test("e2 Instruction Studio: all five ingredients plus the comparison completes", async ({ page }) => {
    await openExhibit(page, G, "instruction-studio");
    const compare = page.getByRole("button", { name: "Compare with the original" });
    await expect(compare).toBeDisabled();
    for (const name of ["goal", "context", "constraints", "example"]) await page.getByRole("button", { name: `Add ${name}` }).click();
    await expect(compare).toBeDisabled();
    await expectNotComplete(page);
    await page.getByRole("button", { name: "Add success criteria" }).click();
    await expect(page.getByText("Please reply “confirmed” by Wednesday noon.").first()).toBeVisible();
    await compare.click();
    await expect(page.getByText("Same Atlas. Different brief.")).toBeVisible();
    await expectExhibitComplete(page);
  });

  const FLAGS: Array<[string, string]> = [
    ["Factors compared", "Missing requirement"],
    ["Orion quotes 905", "Wrong assumption"],
    ["1,200-tonne annual volume", "Calculation error"],
    ["Industry analysts", "Unverified claim"],
    ["unquestionably the best choice", "Overconfidence"],
  ];

  async function flag(page: Page, fragment: string, type: string) {
    await page.getByRole("button", { name: new RegExp(`^Sentence \\d: .*${escape(fragment)}`) }).click();
    await page.getByRole("radio", { name: type }).click();
  }

  test("e3 Review Room: too few finds and shipping don't complete; revising does", async ({ page }) => {
    await openExhibit(page, G, "review-room");
    await flag(page, FLAGS[0]![0], FLAGS[0]![1]);
    await flag(page, "ISO 9001", "Unverified claim");
    await page.getByRole("button", { name: "Check my review" }).click();
    await expect(page.getByText("1 of 5 problems found and named.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Send it back for revision" })).toHaveCount(0);

    await page.getByRole("button", { name: /^Sentence \d: .*ISO 9001/ }).click();
    await page.getByRole("button", { name: "Remove flag" }).click();
    for (const [fragment, type] of FLAGS.slice(1)) await flag(page, fragment, type);
    await page.getByRole("button", { name: "Check my review" }).click();
    await expect(page.getByText("5 of 5 problems found and named.")).toBeVisible();

    await page.getByRole("button", { name: "Ship it as it is" }).click();
    await expect(page.getByText("Think again")).toBeVisible();
    await expectNotComplete(page);
    await page.getByRole("button", { name: "Send it back for revision" }).click();
    await expect(page.getByText("Responsible call")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e4 Builder's Journey: order, leads, loops and foundations complete", async ({ page }) => {
    await openExhibit(page, G, "builders-journey");
    const order = ["Implementation", "Shipping", "Empathy", "Judgment", "Architecture", "Design"];
    const target = ["Empathy", "Design", "Architecture", "Implementation", "Judgment", "Shipping"];
    for (const s of order) await page.getByRole("button", { name: `${s}: Person leads` }).click();
    await page.getByRole("button", { name: "Check the journey" }).click();
    await expect(page.getByText(/of 6 stages in place · some leads are wrong/)).toBeVisible();
    await expectNotComplete(page);

    // Reorder with the keyboard-friendly arrow buttons.
    for (let i = 0; i < target.length; i++) {
      const name = target[i]!;
      let pos = order.indexOf(name);
      while (pos > i) {
        await page.getByRole("button", { name: `Move ${name} up` }).click();
        [order[pos - 1], order[pos]] = [order[pos]!, order[pos - 1]!];
        pos--;
      }
    }
    await page.getByRole("button", { name: "Implementation: Atlas leads" }).click();
    await page.getByRole("button", { name: "Check the journey" }).click();
    await expect(page.getByText("The journey holds together.")).toBeVisible();
    await expectNotComplete(page);

    for (const loop of ["inner", "outer"]) {
      await page.getByRole("button", { name: `Run the ${loop} loop` }).click();
      await page.getByRole("button", { name: `Next step · ${loop} loop` }).click();
      await page.getByRole("button", { name: `Next step · ${loop} loop` }).click();
      await expect(page.getByText("Loop complete.")).toBeVisible();
    }
    for (const f of ["Algorithms", "Data", "Compute"]) {
      const sw = page.getByRole("switch", { name: new RegExp(`^${f}`) });
      await sw.click();
      await expect(page.getByText("Atlas offline")).toBeVisible();
      if (f !== "Compute") await sw.click();
    }
    await expectExhibitComplete(page);
  });
});
