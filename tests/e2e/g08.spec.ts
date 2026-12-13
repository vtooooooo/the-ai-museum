import { expect, test } from "@playwright/test";
import { escape, expectExhibitComplete, expectNotComplete, openExhibit } from "./helpers";

const G = "skills-library";

test.describe("Gallery 08 — The Skills Library", () => {
  test("e1 Teach Once: noise warns, vague description misfires, precise skill completes", async ({ page }) => {
    await openExhibit(page, G, "teach-once");
    for (const t of ["Pull every delivery", "Flag any delivery", "Use the red-amber-green", "Sort suppliers worst-first"]) {
      await page.getByRole("button", { name: new RegExp(`^${t}`) }).click();
    }
    await page.getByRole("button", { name: /^Oh, and the second-floor printer/ }).click();
    await expect(page.getByText("Something here won't be true next month")).toBeVisible();
    await page.getByRole("button", { name: /^Oh, and the second-floor printer/ }).click();

    await page.getByRole("radiogroup", { name: "Name" }).getByRole("radio", { name: "supplier-report" }).click();
    await page.getByRole("radiogroup", { name: "Description" }).getByRole("radio", { name: "Helps with reports." }).click();
    await page.getByRole("button", { name: "Run the four test requests" }).click();
    await expect(page.getByText("2 of 4 misfired")).toBeVisible();
    await expectNotComplete(page);

    await page.getByRole("radiogroup", { name: "Description" }).getByRole("radio", { name: /^Builds Nova's monthly/ }).click();
    await expect(page.getByText("The description changed")).toBeVisible();
    await page.getByRole("button", { name: "Run the four test requests" }).click();
    await expect(page.getByText("Taught once. Applied every month.")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e2 Knowledge Shelves: misshelving is costly; correct shelving + two runs completes", async ({ page }) => {
    await openExhibit(page, G, "knowledge-shelves");
    const shelf = async (title: string, target: string) => {
      await page.getByRole("button", { name: new RegExp(`^Volume: ${escape(title)}`) }).click();
      await page.getByRole("button", { name: `Shelve ${title} on ${target}` }).click();
    };
    await shelf("The six report steps", "SKILL.md");
    await shelf("When to use (and not use) this skill", "SKILL.md");
    await shelf("RAG threshold rules (2 pages)", "References");
    await shelf("Supplier code glossary (40 pages)", "SKILL.md");
    await shelf("fetch_late_deliveries.py", "Scripts");
    await shelf("validate_report.py", "Scripts");
    await shelf("report_template.xlsx", "Assets");
    await shelf("nova_logo.png", "Assets");
    await expect(page.getByText(/Over the guideline/)).toBeVisible();
    await page.getByRole("button", { name: "Check the shelving" }).click();
    await expect(page.getByText("7 of 8 on the right shelf.")).toBeVisible();
    await page.getByRole("button", { name: /Run: .Build March/ }).click();
    await page.getByRole("button", { name: /Run: .What does supplier code/ }).click();
    await expect(page.getByText("It worked — expensively")).toBeVisible();
    await expectNotComplete(page);

    await shelf("Supplier code glossary (40 pages)", "References");
    await page.getByRole("button", { name: "Check the shelving" }).click();
    await expect(page.getByText("A well-kept library.")).toBeVisible();
    await page.getByRole("button", { name: /Run: .Build March/ }).click();
    await expect(page.getByText(/The 40-page glossary stayed on its shelf/)).toBeVisible();
    await expectNotComplete(page);
    await page.getByRole("button", { name: /Run: .What does supplier code/ }).click();
    await expectExhibitComplete(page);
  });

  test("e3 Expertise Exchange: three scenarios, with wrong answers first", async ({ page }) => {
    await openExhibit(page, G, "expertise-exchange");
    const level = (skill: RegExp, l: string) => page.getByRole("radiogroup", { name: skill }).getByRole("radio", { name: l, exact: true }).click();
    await level(/Maya's email tone/, "Personal");
    await level(/Ops report formats/, "Project");
    await level(/Data-handling standard/, "Personal");
    await level(/PDF extraction toolkit/, "Plugin");
    await page.getByRole("button", { name: "Check placements" }).click();
    await expect(page.getByText("Not yet.")).toBeVisible();
    await level(/Data-handling standard/, "Enterprise");
    await page.getByRole("button", { name: "Check placements" }).click();
    await expect(page.getByText("Every skill in the right room.")).toBeVisible();

    const conflict = page.getByRole("radiogroup", { name: "Which version runs?" });
    await conflict.getByRole("radio", { name: "Personal" }).click();
    await page.getByRole("button", { name: "Resolve the conflict" }).click();
    await expect(page.getByText("Not Personal.")).toBeVisible();
    await conflict.getByRole("radio", { name: "Enterprise" }).click();
    await page.getByRole("button", { name: "Resolve the conflict" }).click();
    await expect(page.getByText("Enterprise wins.")).toBeVisible();
    await expectNotComplete(page);

    await page.getByRole("button", { name: "Run the reviewer" }).click();
    await expect(page.getByText("Review failed")).toBeVisible();
    await expect(page.getByText(/fresh contexts don't inherit activated skills/)).toBeVisible();
    await page.getByRole("switch", { name: /Preload supplier-report/ }).click();
    await page.getByRole("button", { name: "Run the reviewer" }).click();
    await expect(page.getByText(/waits\. Nobody is watching/)).toBeVisible();
    await page.getByRole("radiogroup", { name: "Skill tool settings" }).getByRole("radio", { name: "Pre-approve the script" }).click();
    await page.getByRole("button", { name: "Run the reviewer" }).click();
    await expect(page.getByText("Review delivered")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e4 Broken Skill: evidence, five fixes, test, then feature matching", async ({ page }) => {
    await openExhibit(page, G, "broken-skill");
    await page.getByRole("button", { name: "Run the validator" }).click();
    await page.getByRole("button", { name: "Test the skill" }).click();
    await expect(page.getByText(/its metadata can't be parsed/)).toBeVisible();
    await page.getByRole("button", { name: "Read the debug log" }).click();

    const fix = (fault: string, option: RegExp) => page.getByRole("radiogroup", { name: `Fix: ${fault}` }).getByRole("radio", { name: option }).click();
    await fix("Frontmatter is never closed", /^Add the closing ---/);
    await fix("Description too vague to match", /^Describe the task/);
    await fix("Script path doesn't exist", /^Rename the folder/);
    await fix("Missing dependency", /^Declare pandas/);
    await fix("Tool permission blocks the script", /^Remove all restrictions/);
    await expect(page.getByText(/far more power than it needs/)).toBeVisible();
    await page.getByRole("button", { name: "Test the skill" }).click();
    await expect(page.getByText(/The skill triggers, then stops/)).toBeVisible();
    await fix("Tool permission blocks the script", /^Allow only Bash/);
    await page.getByRole("button", { name: "Test the skill" }).click();
    await expect(page.getByText("It works.")).toBeVisible();
    await expectNotComplete(page);

    const answers: Array<[RegExp, string]> = [
      [/^Always use British spelling/, "CLAUDE.md"],
      [/^How to build the supplier report/, "Skill"],
      [/^Block any command/, "Hook"],
      [/^Read live figures/, "MCP"],
      [/^Maya types a shortcut/, "Subagent"],
      [/^Review the finished report/, "Subagent"],
    ];
    for (const [s, f] of answers) await page.getByRole("radiogroup", { name: s }).getByRole("radio", { name: f, exact: true }).click();
    await page.getByRole("button", { name: "Check matches" }).click();
    await expect(page.getByText("5 of 6 matched.")).toBeVisible();
    await expectNotComplete(page);
    await page.getByRole("radiogroup", { name: /^Maya types a shortcut/ }).getByRole("radio", { name: "Slash command", exact: true }).click();
    await page.getByRole("button", { name: "Check matches" }).click();
    await expect(page.getByText("Six needs, six tools.")).toBeVisible();
    await expectExhibitComplete(page);
  });
});
