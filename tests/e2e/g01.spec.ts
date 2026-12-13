import { expect, test } from "@playwright/test";
import { expectExhibitComplete, expectNotComplete, openExhibit, place, readProgress } from "./helpers";

const G = "hall-of-intelligence";

test.describe("Gallery 01 — The Hall of Intelligence", () => {
  test("e1 Prediction Machine: two sentences + both training stages completes", async ({ page }) => {
    await openExhibit(page, G, "prediction-machine");
    await page.getByRole("button", { name: /^faster/ }).click();
    await page.getByRole("button", { name: /^than/ }).click();
    await page.getByRole("button", { name: /^any line in Europe/ }).click();
    await expect(page.getByText(/nothing in the process checked whether it's true/)).toBeVisible();
    await expectNotComplete(page);

    await page.getByRole("button", { name: "Build another sentence" }).click();
    for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Let Atlas pick the most likely word" }).click();
    await expect(page.getByText("Our new conveyor line is faster than the old one.").first()).toBeVisible();
    await expectNotComplete(page);

    await page.getByRole("button", { name: /After pretraining only/ }).click();
    await expect(page.getByText(/posted by user_8812/)).toBeVisible();
    await page.getByRole("button", { name: /After fine-tuning/ }).click();
    await expectExhibitComplete(page);
    expect((await readProgress(page)).exhibits["g01-e1"].completedAt).toBeGreaterThan(0);
  });

  test("e1 repeating the same sentence twice does not complete", async ({ page }) => {
    await openExhibit(page, G, "prediction-machine");
    for (let round = 0; round < 2; round++) {
      for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Let Atlas pick the most likely word" }).click();
      await page.getByRole("button", { name: "Build another sentence" }).click();
    }
    await page.getByRole("button", { name: /After pretraining only/ }).click();
    await page.getByRole("button", { name: /After fine-tuning/ }).click();
    await expectNotComplete(page);
  });

  test("e2 Confidence Trap: wrong verdicts give feedback; correct ones + behaviours complete", async ({ page }) => {
    await openExhibit(page, G, "confidence-trap");
    const claims = [
      ["founded in 1987", "Records support it"],
      ["ISO 14001", "Not supported"],
      ["99.2%", "Not supported"],
      ["52 orders", "Records support it"],
      ["Dr Helena Marsh", "Not supported"],
      ["payment terms are 30 days", "Records support it"],
    ] as const;
    // First, mark everything supported — the overconfident reader.
    for (const [text] of claims) {
      await page.getByRole("button", { name: new RegExp(`^Claim \\d: .*${text}`) }).click();
      await page.getByRole("button", { name: "Records support it" }).click();
    }
    await page.getByRole("button", { name: "Check my verdicts" }).click();
    await expect(page.getByText("3 of 6 correct.")).toBeVisible();

    // Inspect the certification drawer, then fix the verdicts.
    await page.getByRole("tab", { name: "Certification index" }).click();
    await expect(page.getByRole("tabpanel")).toContainText("No record");
    for (const [text, verdict] of claims) {
      await page.getByRole("button", { name: new RegExp(`^Claim \\d: .*${text}`) }).click();
      await page.getByRole("button", { name: verdict }).click();
    }
    await page.getByRole("button", { name: "Check my verdicts" }).click();
    await expect(page.getByText("Three of six claims were invented.")).toBeVisible();
    await expectNotComplete(page);

    const answers = ["Sycophancy", "Verbosity", "Overcaution", "Hallucination"];
    for (let i = 0; i < 4; i++) {
      await page.getByRole("radiogroup", { name: `Reply ${i + 1} shows…` }).getByRole("radio", { name: answers[i] }).click();
    }
    await page.getByRole("button", { name: "Check behaviours" }).click();
    await expect(page.getByText("All four identified.")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e3 Memory Chamber: overflow, two strategies, ask", async ({ page }) => {
    await openExhibit(page, G, "memory-chamber");
    for (const name of ["Atlas's instructions", "Line 3 safety manual", "Kestrel supplier contract", "Maintenance log (30 days)", "Email thread with Alex", "Monday meeting notes"]) {
      await page.getByRole("button", { name: new RegExp(`^${name.replace(/[()]/g, "\\$&")}`) }).click();
    }
    await expect(page.getByText(/1,300 over/)).toBeVisible();
    await page.getByRole("button", { name: /^Drop the oldest/ }).click();
    // Dropping the oldest removes the instructions *and* the manual (loaded second).
    await expect(page.getByText("Removed from context: Atlas's instructions, Line 3 safety manual.")).toBeVisible();
    await page.getByRole("button", { name: "Ask Atlas" }).click();
    await expect(page.getByText("The answer isn't in context")).toBeVisible();

    await page.getByRole("button", { name: "Undo and try another way" }).click();
    await page.getByRole("button", { name: /^Summarise/ }).click();
    await page.getByRole("button", { name: "Ask Atlas" }).click();
    await expect(page.getByText("Detail lost in compression")).toBeVisible();
    await expectExhibitComplete(page);

    await page.getByRole("button", { name: "Undo and try another way" }).click();
    await page.getByRole("button", { name: /^Retrieve selectively/ }).click();
    await page.getByRole("button", { name: "Ask Atlas" }).click();
    await expect(page.getByText("Correct, with its source")).toBeVisible();
  });

  test("e4 Two Kinds: sorting via keyboard path + three settings; constraint miss is surfaced", async ({ page }) => {
    await openExhibit(page, G, "two-kinds-of-intelligence");
    await place(page, "Payment fraud detection", "Generative AI"); // deliberate mistake
    await place(page, "Inbox spam filter", "Predictive AI");
    await place(page, "Spare-parts recommendations", "Predictive AI");
    await place(page, "Motor failure forecast", "Predictive AI");
    await place(page, "Customer newsletter writer", "Generative AI");
    await place(page, "Dashboard code generator", "Generative AI");
    await page.getByRole("button", { name: "Check my sorting" }).click();
    await expect(page.getByText("5 of 6 in the right place.")).toBeVisible();
    await place(page, "Payment fraud detection", "Predictive AI");
    await page.getByRole("button", { name: "Check my sorting" }).click();
    await expect(page.getByText("Four predict, two create.")).toBeVisible();

    await page.getByRole("button", { name: "Generate" }).click();
    await page.getByRole("radio", { name: "Customers" }).click();
    await page.getByRole("radio", { name: "One sentence" }).click();
    await page.getByRole("radio", { name: "Friendly" }).click();
    await expectNotComplete(page);
    await page.getByRole("button", { name: "Generate" }).click();
    await expect(page.getByText("Instruction missed")).toBeVisible();
    await page.getByRole("radio", { name: "Formal" }).click();
    await page.getByRole("button", { name: "Generate" }).click();
    await expect(page.getByText("Instruction followed")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("completing all four exhibits awards the gallery stamp", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const t = Date.now();
      const exhibits: Record<string, unknown> = {};
      for (const n of [2, 3, 4]) exhibits[`g01-e${n}`] = { visitedAt: t, completedAt: t };
      localStorage.setItem("ai-museum:progress", JSON.stringify({ version: 1, visitorName: "", galleries: { g01: { visitedAt: t } }, exhibits, storySeen: {} }));
    });
    await page.goto(`/galleries/${G}`);
    await expect(page.getByText("3 of 4 exhibits complete")).toBeVisible();
    await openExhibit(page, G, "prediction-machine");
    await page.getByRole("button", { name: /^ready/ }).click();
    await page.getByRole("button", { name: /^to/ }).click();
    await page.getByRole("button", { name: /^run\./ }).click();
    await page.getByRole("button", { name: "Build another sentence" }).click();
    await page.getByRole("button", { name: /^delayed/ }).click();
    await page.getByRole("button", { name: /^until/ }).click();
    await page.getByRole("button", { name: /^spring\./ }).click();
    await page.getByRole("button", { name: /After pretraining only/ }).click();
    await page.getByRole("button", { name: /After fine-tuning/ }).click();
    await expect(page.getByText(/its passport stamp is yours/)).toBeVisible();
    await page.goto(`/galleries/${G}`);
    await expect(page.getByText("Stamp collected")).toBeVisible();
    await expect(page.getByRole("img", { name: /Hall of Intelligence stamp — collected/ })).toBeVisible();
  });
});
