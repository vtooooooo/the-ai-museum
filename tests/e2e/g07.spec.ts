import { expect, test, type Page } from "@playwright/test";
import { expectExhibitComplete, expectNotComplete, openExhibit, place } from "./helpers";
import { APPS, SYSTEMS } from "../../src/sim/g07/connector";
import { DOORS, SCENARIOS } from "../../src/sim/g07/doors";

const G = "connection-hub";
const btn = (page: Page, name: string | RegExp) => page.getByRole("button", { name });
const radio = (page: Page, group: string, name: RegExp | string, exact = false) =>
  page.getByRole("radiogroup", { name: group }).getByRole("radio", { name, exact });

test.describe("Gallery 07 — The Connection Hub", () => {
  test("e1 Universal Connector: twelve custom cables, then seven MCP connections, completes", async ({ page }) => {
    await openExhibit(page, G, "universal-connector");
    await expect(btn(page, "Connect the rest for me")).toHaveCount(0);
    await btn(page, "Select Nova Assistant").click();
    for (const s of SYSTEMS.slice(0, 3)) await btn(page, `Connect Nova Assistant to ${s.name}`).click();
    await btn(page, "Connect the rest for me").click();
    await expect(page.getByText("Integrations to maintain: 12 / 12", { exact: true })).toBeVisible();
    await btn(page, "Inventory changes its API").click();
    await expect(page.getByText("3 integrations to update", { exact: true })).toBeVisible();
    await expectNotComplete(page);

    await radio(page, "Wiring", /^Model Context Protocol/).click();
    for (const a of APPS) await btn(page, `Add an MCP client to ${a.name}`).click();
    for (const s of SYSTEMS) await btn(page, `Wrap ${s.name} in an MCP server`).click();
    await expect(page.getByText("Integrations to maintain: 7 / 7", { exact: true })).toBeVisible();
    await btn(page, "Inventory changes its API").click();
    await expect(page.getByText("1 integration to update", { exact: true })).toBeVisible();
    await expect(page.getByText("12 versus 7", { exact: true })).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e2 Follow the Signal: the wrong tool can't be sent; the round trip plus a second transport completes", async ({ page }) => {
    await openExhibit(page, G, "follow-the-signal");
    const send = btn(page, "Send message");
    for (let i = 0; i < 4; i++) await send.click();
    await expect(send).toBeDisabled();
    await radio(page, "Which tool should Claude call?", /^reserve_part/).click();
    await expect(page.getByText("Not that one", { exact: true })).toBeVisible();
    await expect(send).toBeDisabled();
    await radio(page, "Which tool should Claude call?", /^check_stock/).click();
    await expect(page.getByText("Good choice", { exact: true })).toBeVisible();
    for (let i = 0; i < 6; i++) await send.click();
    await expect(page.getByText("Round trip complete", { exact: true })).toBeVisible();
    await expect(page.getByRole("list", { name: "Messages sent" }).getByRole("listitem")).toHaveCount(10);
    await expectNotComplete(page);
    await radio(page, "Transport between client and server", /^HTTP/).click();
    await expectExhibitComplete(page);
  });

  test("e3 Three Doors: one misplaced request is caught; all correct completes", async ({ page }) => {
    await openExhibit(page, G, "three-doors");
    for (const s of SCENARIOS) await place(page, s.text, s.id === "stock" ? DOORS.resources.name : DOORS[s.door].name);
    await btn(page, "Open the doors").click();
    await expect(page.getByText(`${SCENARIOS.length - 1} of ${SCENARIOS.length} correct`, { exact: true })).toBeVisible();
    await expectNotComplete(page);
    await place(page, SCENARIOS.find((s) => s.id === "stock")!.text, DOORS.tools.name);
    await btn(page, "Open the doors").click();
    await expect(page.getByText("Every request through the right door", { exact: true }).last()).toBeVisible();
    await expectExhibitComplete(page);
  });

  test("e4 Connection Inspector: success plus three distinct failures completes", async ({ page }) => {
    await openExhibit(page, G, "connection-inspector");
    await btn(page, "Run call_tool").click();
    await expect(page.getByText(/in_stock.*37/)).toBeVisible();

    await radio(page, "Value for sku", /^200/).click();
    await btn(page, "Run call_tool").click();
    await expect(page.getByText(/Input should be a valid string/)).toBeVisible();

    await radio(page, "Value for sku", /^"C200-BELT"/).click();
    await radio(page, "Tool", /^reserve_part/).click();
    await btn(page, "Run call_tool").click();
    await expect(page.getByText(/requires write access/)).toBeVisible();
    await expectNotComplete(page);

    await radio(page, "Primitive", "Resources", true).click();
    await radio(page, "Resource URI", /line-9/).click();
    await btn(page, "Run read_resource").click();
    await expect(page.getByText(/Resource not found: docs:\/\/handbook\/line-9/)).toBeVisible();
    await expectExhibitComplete(page);

    await btn(page, "Look at the code behind this server").click();
    await expect(page.getByText(/@mcp\.tool\(\)/)).toBeVisible();
  });
});
