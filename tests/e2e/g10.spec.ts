import { expect, test } from "@playwright/test";
import { expectExhibitComplete, expectNotComplete, openExhibit, place } from "./helpers";

const G = "future-enterprise";

test.describe("Gallery 10 — The Future Enterprise", () => {
  test("e1 Enterprise Blueprint: staff the team and set seven controls", async ({ page }) => {
    await openExhibit(page, G, "enterprise-blueprint");
    const duties: Array<[string, string]> = [
      ["Champions the why and clears blockers at leadership level", "Project Manager"],
      ["Runs the timeline, owners and launch plan", "Executive Sponsor"],
      ["Configures sign-on, provisioning and integrations", "IT Lead"],
      ["Designs training and builds AI fluency", "Enablement Lead"],
      ["Writes launch messages and shares success stories", "Internal Communications Lead"],
    ];
    for (const [d, r] of duties) await place(page, d, r);
    await page.getByRole("button", { name: "Check the team" }).click();
    await expect(page.getByText("3 of 5 correct.")).toBeVisible();
    await place(page, "Champions the why and clears blockers at leadership level", "Executive Sponsor");
    await place(page, "Runs the timeline, owners and launch plan", "Project Manager");
    await page.getByRole("button", { name: "Check the team" }).click();
    await expect(page.getByText("The team is in place.")).toBeVisible();

    const controls: Array<[string, RegExp]> = [
      ["Single sign-on (SSO)", /^Sign in with Nova's company identity/],
      ["Provisioning (SCIM)", /^Sync accounts automatically/],
      ["Permissions", /^Role-based access/],
      ["Data retention", /^Retention period set/],
      ["Integrations", /^An approved, reviewed list/],
      ["Usage limits", /^Per-team limits/],
      ["Launch message", /10× faster/],
    ];
    for (const [c, o] of controls) await page.getByRole("radiogroup", { name: c, exact: true }).getByRole("radio", { name: o }).click();
    await expect(page.getByText("1 control would cause trouble")).toBeVisible();
    await expectNotComplete(page);
    await page.getByRole("radiogroup", { name: "Launch message", exact: true }).getByRole("radio", { name: /^Why we're doing this/ }).click();
    await expect(page.getByText("Ready to open the doors.")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e2 J-curve: record a recovering curve and a stalled one", async ({ page }) => {
    await openExhibit(page, G, "j-curve");
    await page.getByRole("button", { name: "Record this curve" }).click();
    await expect(page.getByText("Curve 1: recovers")).toBeVisible();
    await page.getByRole("button", { name: "Record this curve" }).click();
    await expectNotComplete(page);
    for (const s of ["Training & skill-building", "Leadership support", "Psychological safety & experimentation", "Ongoing enablement"]) {
      await page.getByRole("slider", { name: s }).fill("10");
    }
    await expect(page.getByText("The dip becomes the destination")).toBeVisible();
    await page.getByRole("button", { name: "Record this curve" }).click();
    await expect(page.getByText("Curve 3: stuck below baseline")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e3 Adoption Strategy: a stalled phase, then three phases and roles", async ({ page }) => {
    await openExhibit(page, G, "adoption-strategy");
    const add = async (area: string, n: number) => {
      for (let i = 0; i < n; i++) await page.getByRole("button", { name: `Add 10 to ${area}` }).click();
    };
    const remove = async (area: string, n: number) => {
      for (let i = 0; i < n; i++) await page.getByRole("button", { name: `Remove 10 from ${area}` }).click();
    };
    await add("Technology", 1);
    await add("People", 6);
    await add("Leadership", 2);
    await add("Governance", 1);
    await page.getByRole("button", { name: "Run Activation" }).click();
    await expect(page.getByText("This phase stalls")).toBeVisible();
    await expect(page.getByText(/Technology too low/)).toBeVisible();
    await remove("People", 3);
    await add("Technology", 3);
    await page.getByRole("button", { name: "Run Activation" }).click();
    await expect(page.getByText("Activation succeeded")).toBeVisible();

    await add("Technology", 2);
    await add("People", 5);
    await add("Leadership", 2);
    await add("Governance", 1);
    await page.getByRole("button", { name: "Run Acceleration" }).click();
    await expect(page.getByText("Acceleration succeeded")).toBeVisible();

    await add("Technology", 3);
    await add("People", 3);
    await add("Leadership", 1);
    await add("Governance", 3);
    await page.getByRole("button", { name: "Run Expansion" }).click();
    await expect(page.getByText("Expansion succeeded")).toBeVisible();
    await expectNotComplete(page);

    const roles: Array<[RegExp, string]> = [
      [/^Drives cultural adoption/, "Champion"],
      [/^Runs structured skill-building/, "Trainer"],
      [/^Gives everyday peer support/, "Champion"],
      [/^Delivers a structured curriculum/, "Trainer"],
      [/^Encourages colleagues to experiment/, "Champion"],
      [/^Delivers formal education/, "Trainer"],
    ];
    for (const [s, r] of roles) await page.getByRole("radiogroup", { name: s }).getByRole("radio", { name: r }).click();
    await page.getByRole("button", { name: "Check roles" }).click();
    await expect(page.getByText("Culture and curriculum.")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e4 Transformation Challenge: shortcuts stall Nova, replay can transform it", async ({ page }) => {
    await openExhibit(page, G, "transformation-challenge");
    const choose = async (label: RegExp, last: boolean) => {
      await page.getByRole("button", { name: label }).click();
      await expect(page.getByText("What happened")).toBeVisible();
      await page.getByRole("button", { name: last ? "See the ending" : "Next round" }).click();
    };
    const shortcuts = [/^A company-wide chatbot/, /^Give Atlas admin access/, /^A line in CLAUDE\.md/, /^Announce \+70%/, /^Mandate AI for all/];
    for (const [i, label] of shortcuts.entries()) {
      if (i === 4) await expectNotComplete(page);
      await choose(label, i === 4);
    }
    await expect(page.getByRole("heading", { name: "The pilot stalled" })).toBeVisible();
    await expectExhibitComplete(page);

    await page.getByRole("button", { name: "Play again" }).click();
    const best = [/^Modernise the inventory system/, /^Connect via MCP/, /^SSO \+ SCIM/, /^Check baselines/, /^Create a Center of Excellence/];
    for (const [i, label] of best.entries()) await choose(label, i === 4);
    await expect(page.getByRole("heading", { name: "Nova changed how it works" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Play again" })).toBeVisible();
  });
});
