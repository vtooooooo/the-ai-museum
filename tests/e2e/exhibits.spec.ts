import { expect, test } from "@playwright/test";
import { GALLERIES } from "../../src/content";
import { completeExhibit, openExhibit, readProgress } from "./helpers";

// Every exhibit works on a fresh visit, straight from a link: defaults stand in for earlier galleries.
for (const g of GALLERIES) {
  for (const e of g.exhibits) {
    test(`${e.id} ${e.title} works on its own`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (x) => errors.push(x.message));
      await openExhibit(page, `/galleries/${g.slug}/${e.slug}`);
      await expect(page.locator("[data-learn]")).toHaveCount(0);
      await completeExhibit(page, e.id);
      expect((await readProgress(page)).exhibits[e.id].completedAt).toBeGreaterThan(0);
      expect(errors).toEqual([]);
    });
  }
}
