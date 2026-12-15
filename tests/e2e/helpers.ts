import { expect, type Locator, type Page } from "@playwright/test";

export async function openExhibit(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("#exhibit-title")).toBeVisible();
  // Exhibits load in the browser (they read your saved day); wait until the activity is there.
  await expect(page.locator('[aria-label="Activity"] [aria-busy="true"]')).toHaveCount(0);
  await expect(page.locator('[aria-label="Activity"] > *').first()).toBeVisible();
}

const act = (page: Page) => page.getByRole("region", { name: "Activity" });
const btn = (page: Page, name: string | RegExp) => act(page).getByRole("button", { name, exact: typeof name === "string" });

/** Type into the exhibit's conversation bar and send. */
export async function ask(page: Page, text: string) {
  const input = act(page).locator("[data-ask] input");
  await input.fill(text);
  await act(page).getByRole("button", { name: "Send" }).click();
}

/** The last thing the simulated assistant said. */
export function lastReply(page: Page): Locator {
  return act(page).locator("[data-says]").last();
}

/** Solve the maze on screen with the keyboard, reading its walls (bit 1 up, 2 right, 4 down, 8 left). */
export async function solveMaze(page: Page) {
  const box = act(page).locator("[data-maze]");
  const open = (await box.getAttribute("data-maze"))!.split(",").map(Number);
  const size = Math.round(Math.sqrt(open.length));
  const dirs = [
    { bit: 1, dx: 0, dy: -1, key: "ArrowUp" },
    { bit: 2, dx: 1, dy: 0, key: "ArrowRight" },
    { bit: 4, dx: 0, dy: 1, key: "ArrowDown" },
    { bit: 8, dx: -1, dy: 0, key: "ArrowLeft" },
  ];
  const prev = new Map<number, [number, string]>([[0, [-1, ""]]]);
  const queue = [0];
  while (queue.length) {
    const c = queue.shift()!;
    for (const d of dirs) {
      if (!(open[c]! & d.bit)) continue;
      const n = c + d.dx + d.dy * size;
      if (!prev.has(n)) {
        prev.set(n, [c, d.key]);
        queue.push(n);
      }
    }
  }
  const keys: string[] = [];
  for (let c = size * size - 1; c !== 0; c = prev.get(c)![0]) keys.unshift(prev.get(c)![1]);
  await box.focus();
  for (const k of keys) await page.keyboard.press(k);
  await expect(box).toHaveAttribute("data-finished", "true");
  return keys.length;
}

/**
 * Do each exhibit's real activity through its controls (the keyboard/touch path).
 * Works from a fresh visit too: every exhibit has sensible defaults when earlier galleries weren't visited.
 */
export const DO: Record<string, (page: Page) => Promise<void>> = {
  "g01-e1": async (p) => {
    await ask(p, "Plan my morning, I start work at 9:30");
    await expect(act(p).locator("[data-block]").first()).toBeVisible();
  },
  "g01-e2": async (p) => {
    await btn(p, "Meditate").click();
    await btn(p, "Update my morning").click();
  },
  "g01-e3": async (p) => {
    await btn(p, "Open the weather app").click();
    await act(p).locator("[data-weather-line]").click();
    await btn(p, "Use the weather app's forecast").click();
  },
  "g01-e4": async (p) => {
    await ask(p, "Leave earlier so I'm not late");
    await btn(p, "Approve my morning").click();
  },
  "g02-e1": async (p) => {
    await act(p).getByRole("radio", { name: "Let AI plan it" }).click();
    await btn(p, "Decide").click();
  },
  "g02-e2": async (p) => {
    await act(p).getByRole("radio", { name: "Legs" }).click();
    await btn(p, /^(Plan|Organise) my workout$/).click();
  },
  "g02-e3": async (p) => {
    await act(p).getByRole("button", { name: /^Swap / }).first().click();
    await expect(lastReply(p)).toBeVisible(); // swapped, or explains why it can't
    await act(p).getByRole("button", { name: /^Remove / }).last().click();
    await btn(p, "Keep these changes").click();
  },
  "g02-e4": async (p) => {
    await act(p).getByRole("radio", { name: "Hard" }).click();
    await btn(p, "Approve my workout").click();
  },
  "g03-e1": async (p) => {
    for (const [type, colour] of [
      ["T-shirts", "White t-shirt"],
      ["Jeans", "Blue jeans"],
      ["Shoes", "White shoes"],
      ["Jackets", "Navy jacket"],
    ] as const) {
      await btn(p, type).click();
      await btn(p, colour).click();
    }
    await btn(p, "Catalogue my wardrobe").click();
  },
  "g03-e2": async (p) => {
    await btn(p, "Choose my outfit").click();
  },
  "g03-e3": async (p) => {
    await btn(p, "Ask for a better outfit").click();
    await btn(p, "Use this one").last().click({ timeout: 10_000 });
  },
  "g03-e4": async (p) => {
    await btn(p, "Wear this today").click();
  },
  "g04-e1": async (p) => {
    await btn(p, "High protein").click();
    await btn(p, "Give the agent its goal").click();
  },
  "g04-e2": async (p) => {
    await ask(p, "6 eggs, bread, butter, spinach, cheese and tomatoes");
    await btn(p, "Find a breakfast").click();
  },
  "g04-e3": async (p) => {
    await btn(p, "Let the agent handle it").click();
    // If the agent can't work around it, it asks you for help.
    const help = btn(p, "I'll get some");
    await expect(help.or(p.locator("[data-learn]"))).toBeVisible({ timeout: 10_000 });
    if (await help.isVisible()) await help.click();
  },
  "g04-e4": async (p) => {
    await btn(p, "Start cooking").click();
    await act(p).getByRole("checkbox", { name: "Speed up time" }).check();
    await btn(p, "Serve breakfast").click({ timeout: 15_000 });
  },
  "g05-e1": async (p) => {
    await ask(p, "A to-do list where I can tick off tasks");
  },
  "g05-e2": async (p) => {
    await btn(p, "Build it").click();
  },
  "g05-e3": async (p) => {
    await ask(p, "Add priorities and colour them");
  },
  "g05-e4": async (p) => {
    await act(p).locator("#new-task").fill("Call the dentist");
    await btn(p, "Add").click();
    await act(p).getByRole("checkbox", { name: "Done: Call the dentist" }).click();
    await btn(p, "Save as project instructions").click();
  },
  "g06-e1": async (p) => {
    await act(p).getByRole("checkbox", { name: /^Done: / }).first().click();
    await act(p).locator("[data-refresh]").click();
    await ask(p, "Finished tasks come back after I refresh");
  },
  "g06-e2": async (p) => {
    await btn(p, "Investigate first").click();
    await btn(p, "Approve the plan").click({ timeout: 10_000 });
  },
  "g06-e3": async (p) => {
    await act(p).getByRole("switch", { name: "Edit how tasks are saved" }).check();
    await btn(p, "Apply the fix").click();
  },
  "g06-e4": async (p) => {
    await act(p).getByRole("checkbox", { name: /^Done: / }).first().click();
    await act(p).locator("[data-refresh]").click();
    await act(p).getByRole("switch").check();
    await btn(p, "Test the check: bring the bug back in a separate copy").click();
  },
  "g07-e1": async (p) => {
    await ask(p, "What's the fastest way home?");
  },
  "g07-e2": async (p) => {
    for (const s of ["Maps", "Weather", "Groceries"]) await btn(p, s).click();
  },
  "g07-e3": async (p) => {
    await btn(p, "Start driving").click();
    await btn(p, "Find another way").click({ timeout: 10_000 });
  },
  "g07-e4": async (p) => {
    await ask(p, "Pasta tonight");
    await btn(p, /^(Collect the groceries|Head home)$/).click();
  },
  "g08-e1": async (p) => {
    await ask(p, "Something quick tonight");
  },
  "g08-e2": async (p) => {
    await act(p).getByRole("radio", { name: "Hot" }).click();
  },
  "g08-e3": async (p) => {
    await btn(p, "Save my cooking skill").click();
  },
  "g08-e4": async (p) => {
    await act(p).locator("[data-ask] button[type=button]").first().click();
    await act(p).getByRole("button", { name: "Send" }).click();
    await btn(p, "Cook it").click();
  },
  "g09-e1": async (p) => {
    await solveMaze(p);
  },
  "g09-e2": async (p) => {
    await btn(p, "Ask AI for a hint").click();
    await solveMaze(p);
  },
  "g09-e3": async (p) => {
    // Needs real rounds: play them first if this is a fresh visit.
    const fresh = act(p).getByRole("link", { name: "Play round 1" });
    await expect(fresh.or(act(p).getByRole("radio", { name: "Not sure" }))).toBeVisible();
    if (await fresh.isVisible()) {
      await openExhibit(p, "/galleries/play-a-game/play-normally");
      await solveMaze(p);
      await openExhibit(p, "/galleries/play-a-game/play-with-ai");
      await solveMaze(p);
      await openExhibit(p, "/galleries/play-a-game/did-it-help");
    }
    await act(p).getByRole("radio", { name: "Not sure" }).click();
  },
  "g09-e4": async (p) => {
    await act(p).getByRole("radio", { name: "Plan the route with me first" }).click();
    await btn(p, "Play round 3").click();
    await solveMaze(p);
  },
  "g10-e1": async (p) => {
    while (await btn(p, "Next moment").isVisible()) await btn(p, "Next moment").click();
    await btn(p, "That was my day").click();
  },
  "g10-e2": async (p) => {
    await act(p).getByRole("switch", { name: "Keep: Help during games" }).click();
    await btn(p, "Keep these for tomorrow").click();
  },
  "g10-e3": async (p) => {
    await act(p).getByRole("switch", { name: "Paying for things" }).click();
    await btn(p, "Save my boundaries").click();
  },
  "g10-e4": async (p) => {
    await btn(p, "Set tomorrow's routine").click();
  },
};

/** Do the exhibit on screen, then wait for its takeaway. */
export async function completeExhibit(page: Page, id: string) {
  await DO[id]!(page);
  await expect(page.locator("[data-learn]")).toBeVisible({ timeout: 15_000 });
}

export async function readProgress(page: Page) {
  return page.evaluate(() => JSON.parse(window.localStorage.getItem("ai-museum:progress") ?? "null"));
}

export async function readDay(page: Page) {
  return page.evaluate(() => JSON.parse(window.localStorage.getItem("ai-museum:day") ?? "null"));
}
