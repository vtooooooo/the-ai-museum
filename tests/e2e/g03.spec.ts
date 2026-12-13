import { expect, test, type Page } from "@playwright/test";
import { expectExhibitComplete, expectNotComplete, openExhibit, place, readProgress } from "./helpers";

const G = "engine-room";

function group(page: Page, name: string | RegExp) {
  return page.getByRole("radiogroup", { name });
}

test.describe("Gallery 03 — The Engine Room", () => {
  test("e1 Behind the Conversation: a rejected request, then a complete one", async ({ page }) => {
    await openExhibit(page, G, "behind-the-conversation");
    const send = page.getByRole("button", { name: "Send request" });
    await send.click();
    await expect(page.getByText("Rejected before it reached the model.")).toBeVisible();
    await expect(page.getByText("error: model: field required")).toBeVisible();
    await expectNotComplete(page);

    await group(page, "model").getByRole("radio", { name: "Sonnet" }).click();
    await send.click();
    await expect(page.getByText("error: messages: at least one message is required")).toBeVisible();
    await group(page, "messages").getByRole("radio", { name: "Summarise ticket #4471" }).click();
    await group(page, "system").getByRole("radio", { name: /Maintenance assistant/ }).click();
    await expect(page.getByText('"system": "You are Nova')).toBeVisible();
    await send.click();
    await expect(page.getByText("A complete answer.")).toBeVisible();
    await expect(page.getByText('stop_reason: "end_turn"')).toBeVisible();
    await expectExhibitComplete(page);
    expect((await readProgress(page)).exhibits["g03-e1"].completedAt).toBeGreaterThan(0);
  });

  test("e1 a success alone does not complete; a truncation does", async ({ page }) => {
    await openExhibit(page, G, "behind-the-conversation");
    await group(page, "model").getByRole("radio", { name: "Haiku" }).click();
    await group(page, "messages").getByRole("radio", { name: "Summarise ticket #4471" }).click();
    await page.getByRole("button", { name: "Send request" }).click();
    await expect(page.getByText("A complete answer.")).toBeVisible();
    await expectNotComplete(page);
    await group(page, "max_tokens").getByRole("radio", { name: "20" }).click();
    await page.getByRole("button", { name: "Send request" }).click();
    await expect(page.getByText("Cut off: the output limit was reached.")).toBeVisible();
    await expect(page.getByText('stop_reason: "max_tokens"')).toBeVisible();
    await expectExhibitComplete(page);
  });

  const JOBS: Array<[string, string]> = [
    ["Tag a million support tickets a month", "Haiku"],
    ["Triage shop-floor questions in real time", "Haiku"],
    ["Draft the weekly operations report", "Sonnet"],
    ["Refactor the 20-year-old line-control software", "Opus"],
    ["Redesign production scheduling across 12 plants", "Fable"],
  ];

  test("e2 Choose Your Engine: under-powered engines struggle; fitting engines complete", async ({ page }) => {
    await openExhibit(page, G, "choose-your-engine");
    const run = page.getByRole("button", { name: "Run the jobs" });
    await expect(run).toBeDisabled();
    for (const [job] of JOBS) await group(page, `Engine for: ${job}`).getByRole("radio", { name: "Haiku" }).click();
    await run.click();
    await expect(page.getByText("3 jobs may struggle.")).toBeVisible();
    await expectNotComplete(page);
    for (const [job, engine] of JOBS) await group(page, `Engine for: ${job}`).getByRole("radio", { name: engine }).click();
    await run.click();
    await expect(page.getByText("Every engine fits its job.")).toBeVisible();
    await expect(page.getByText("1.0× the best-fit line-up")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e2 over-provisioning everything still runs, with a cost warning", async ({ page }) => {
    await openExhibit(page, G, "choose-your-engine");
    for (const [job] of JOBS) await group(page, `Engine for: ${job}`).getByRole("radio", { name: "Fable" }).click();
    await page.getByRole("button", { name: "Run the jobs" }).click();
    await expect(page.getByText("Every job runs — 4 with more engine than it needs.")).toBeVisible();
    await expectExhibitComplete(page);
  });

  const LAYOUT: Record<string, string[]> = {
    Primitives: ["Messages API", "Tools", "Files", "Web search", "MCP"],
    Infrastructure: ["Managed agents", "Retries", "Queues", "Memory"],
    Controls: ["Dashboards", "Evaluations", "Workspaces"],
  };

  test("e3 Build the Platform: a misplaced layer fails its moment; a correct stack survives all three", async ({ page }) => {
    await openExhibit(page, G, "build-the-platform");
    for (const c of LAYOUT.Primitives!) await place(page, c, "Primitives");
    await page.getByRole("button", { name: "Test: Launch day" }).click();
    await expect(page.getByRole("region", { name: "Primitives layer" }).getByText("Survived")).toBeVisible();
    // Dashboards in infrastructure: the surge test fails.
    for (const c of [...LAYOUT.Infrastructure!.slice(0, 3), "Dashboards"]) await place(page, c, "Infrastructure");
    await page.getByRole("button", { name: "Test: Demand ×10" }).click();
    await expect(page.getByRole("region", { name: "Infrastructure layer" }).getByText("Failed")).toBeVisible();
    await expectNotComplete(page);

    await place(page, "Dashboards", "Controls");
    await place(page, "Memory", "Infrastructure");
    for (const c of ["Evaluations", "Workspaces"]) await place(page, c, "Controls");
    for (const m of ["Launch day", "Demand ×10", "Sarah's audit"]) await page.getByRole("button", { name: `Test: ${m}` }).click();
    await expect(page.getByText("Built, scaled and governed.")).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e4 Resource Control Panel: a usage limit throttles; caching fits the budget; tools matched", async ({ page }) => {
    await openExhibit(page, G, "resource-control-panel");
    await expect(page.getByText("Over budget by 225 units.")).toBeVisible();
    await page.getByRole("switch", { name: /^Daily usage limit/ }).click();
    await expect(page.getByText(/tickets throttled by the limit\./)).toBeVisible();
    await expectNotComplete(page);
    await page.getByRole("switch", { name: /^Prompt caching/ }).click();
    await expect(page.getByText("All tickets processed within budget.")).toBeVisible();
    await expect(page.getByText("555 / 600 budget")).toBeVisible();
    await expectNotComplete(page);

    const tools: Array<[RegExp, string]> = [
      [/directly over HTTP/, "REST API"],
      [/library in its own language/, "SDK"],
      [/from the terminal/, "Command-line tool"],
      [/manages API keys/, "Console"],
    ];
    await group(page, tools[0]![0]).getByRole("radio", { name: "Console" }).click();
    await expect(page.getByText(/Not the best fit/)).toBeVisible();
    for (const [purpose, tool] of tools) await group(page, purpose).getByRole("radio", { name: tool }).click();
    await expectExhibitComplete(page);
  });
});
