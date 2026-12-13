import { expect, test } from "@playwright/test";
import { escape, expectExhibitComplete, expectNotComplete, openExhibit } from "./helpers";

const G = "delivery-studio";

test.describe("Gallery 09 — The Delivery Studio", () => {
  test("e1 Find the Opportunity: classify six, reject an unowned pilot, choose a qualified one", async ({ page }) => {
    await openExhibit(page, G, "find-the-opportunity");
    const cases: Array<[string, string]> = [
      ["Modernise the legacy inventory system", "Structural"],
      ["Lift test coverage on the payments service", "Structural"],
      ["Document 200 undocumented internal APIs", "Structural"],
      ["Build a customer self-service portal", "Structural"],
      ["AI autocomplete for everyone's email", "Marginal"],
      ["A chatbot that answers anything for anyone", "Structural"],
    ];
    for (const [title, gain] of cases) {
      await page.getByRole("button", { name: `Investigate: ${title}` }).click();
      await page.getByRole("radiogroup", { name: `Gain type: ${title}` }).getByRole("radio", { name: gain }).click();
    }
    await page.getByRole("button", { name: "Check classification" }).click();
    await expect(page.getByText("5 of 6 classified correctly.")).toBeVisible();
    await page.getByRole("radiogroup", { name: "Gain type: A chatbot that answers anything for anyone" }).getByRole("radio", { name: "Marginal" }).click();
    await page.getByRole("button", { name: "Check classification" }).click();
    await expect(page.getByText("Four structural, two marginal.")).toBeVisible();

    const pilot = page.getByRole("radiogroup", { name: "Pilot candidate" });
    await pilot.getByRole("radio", { name: "Document 200 undocumented internal APIs" }).click();
    await page.getByRole("button", { name: "Propose as the pilot" }).click();
    await expect(page.getByText("Sarah's steering group says no.")).toBeVisible();
    await expect(page.getByText(/weak on developer readiness/)).toBeVisible();
    await expectNotComplete(page);
    await pilot.getByRole("radio", { name: new RegExp(`^${escape("Modernise the legacy inventory system")}`) }).click();
    await page.getByRole("button", { name: "Propose as the pilot" }).click();
    await expect(page.getByText("Qualified.", { exact: true })).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e2 Design the Pilot: default charter fails; a healthy charter completes", async ({ page }) => {
    await openExhibit(page, G, "design-the-pilot");
    await page.getByRole("button", { name: "Simulate 30 days" }).click();
    await expect(page.getByText(/problems surfaced/)).toBeVisible();
    await expect(page.getByText(/Kickoff without baselines/)).toBeVisible();
    await expectNotComplete(page);

    await page.getByRole("slider", { name: "Cohort size" }).fill("16");
    await page.getByRole("radiogroup", { name: "Participants" }).getByRole("radio", { name: "The team that owns the system" }).click();
    await page.getByRole("radiogroup", { name: "Scope" }).getByRole("radio", { name: "One use case" }).click();
    await page.getByRole("radiogroup", { name: "Duration" }).getByRole("radio", { name: "30 days" }).click();
    await page.getByRole("radiogroup", { name: "Success threshold" }).getByRole("radio", { name: /Cycle time down/ }).click();
    await page.getByRole("switch", { name: /Capture baseline metrics/ }).click();
    await page.getByRole("switch", { name: /Book the assessment dates/ }).click();
    await expect(page.getByText("Charter changed")).toBeVisible();
    await page.getByRole("button", { name: "Simulate 30 days" }).click();
    await expect(page.getByText(/Week 1 lost waiting for licences/)).toBeVisible();
    await expectNotComplete(page);

    await page.getByRole("switch", { name: /Licences, SSO and security approval/ }).click();
    await page.getByRole("button", { name: "Simulate 30 days" }).click();
    await expect(page.getByText("A pilot that can make a decision")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e3 Prove the Value: measuring all four is not enough until the formulas are viewed", async ({ page }) => {
    await openExhibit(page, G, "prove-the-value");
    const roi = page.getByRole("complementary", { name: "ROI scorecard" });
    await expect(roi).toContainText("2108%");
    await page.getByRole("slider", { name: "Assumed hours after (per module)" }).fill("1");
    await expect(roi).toContainText("2581%");
    await page.getByRole("button", { name: "Measure developer productivity in the pilot" }).click();
    await expect(page.getByText("Part evidence, part hope")).toBeVisible();
    for (const c of ["code quality", "usage & adoption", "developer sentiment"]) {
      await page.getByRole("button", { name: `Measure ${c} in the pilot` }).click();
    }
    await expect(page.getByText("From 2581% assumed to 755% measured")).toBeVisible();
    await expectNotComplete(page);
    await page.getByRole("button", { name: /Show the formulas/ }).click();
    await expect(page.getByText(/ROI = \(£18,475 − £2,160\)/)).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e4 Handoff Challenge: decoy creates dependency; clean kit + four-part pack completes", async ({ page }) => {
    await openExhibit(page, G, "handoff-challenge");
    const items = [
      "Documentation & runbooks",
      "Reusable Skills for the core workflows",
      "ROI evidence pack (baseline vs after)",
      "Escalation path for blockers",
      "Named internal champion",
      "CLAUDE.md owner & update schedule",
      "Office hours & adoption coaching",
      "Post-engagement health-check dates",
      "Your personal mobile number for every question",
    ];
    for (const i of items) await page.getByRole("switch", { name: new RegExp(`^${escape(i)}`) }).click();
    await page.getByRole("button", { name: "Fast-forward six months" }).click();
    await expect(page.getByText("1 failure mode appeared")).toBeVisible();
    await expect(page.getByText("Dependency on the FDE")).toBeVisible();
    await page.getByRole("switch", { name: /^Your personal mobile number/ }).click();
    await page.getByRole("button", { name: "Fast-forward six months" }).click();
    await expect(page.getByText("Nova runs it without you.")).toBeVisible();
    await expectNotComplete(page);

    for (const d of ["Qualification", "Pilot design", "ROI scorecard", "Champion plan", "“The Future of AI” keynote slides"]) {
      await page.getByRole("button", { name: new RegExp(`^${escape(d)}`) }).click();
    }
    await page.getByRole("button", { name: "Assemble the pack" }).click();
    await expect(page.getByText("Not the pack Sarah needs")).toBeVisible();
    await page.getByRole("button", { name: /^“The Future of AI”/ }).click();
    await page.getByRole("button", { name: "Assemble the pack" }).click();
    await expect(page.getByText("Qualification · Pilot design · ROI scorecard · Champion plan")).toBeVisible();
    await expectExhibitComplete(page);
  });
});
