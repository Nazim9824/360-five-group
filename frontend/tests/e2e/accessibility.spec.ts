import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { ROUTES } from "./helpers";

/**
 * Automated WCAG checks with axe-core: every rule tagged for WCAG 2.0, 2.1 and 2.2,
 * levels A and AA (70 rules in axe-core 4.14.1). Runs at all five widths.
 *
 * Automated tools find only part of all accessibility problems. "Incomplete" results
 * (items axe cannot decide, e.g. text over images) must be checked by hand; they are
 * attached to the test report. See README.md, "Accessibility".
 */
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

const PAGES = [...ROUTES.map((r) => r.path), "/no-such-page/"];

for (const path of PAGES) {
  test(`WCAG 2.2 A/AA automated rules: ${path}`, async ({ page }, testInfo) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();

    const summary = (items: typeof results.violations) =>
      items.map((v) => ({ rule: v.id, impact: v.impact, help: v.help, targets: v.nodes.map((n) => n.target.join(" ")) }));
    await testInfo.attach("axe-summary", {
      body: JSON.stringify(
        { url: path, passes: results.passes.length, violations: summary(results.violations), needsManualReview: summary(results.incomplete) },
        null,
        2,
      ),
      contentType: "application/json",
    });

    expect(results.passes.length, "axe ran its checks").toBeGreaterThan(0);
    expect(summary(results.violations)).toEqual([]);
  });
}
