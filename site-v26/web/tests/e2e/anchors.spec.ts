import { expect, test } from "@playwright/test";
import { SERVICES } from "../../src/content/services";
import { revealFooter, topOf, watchPage } from "./helpers";

// The sticky-header offset from base.css (scroll-padding-top: 96px). Allow a little leeway.
const landedBelowHeader = (top: number) => top >= 0 && top <= 120;

test.describe("section anchors", () => {
  test("every service anchor opens directly at its section", async ({ page }) => {
    for (const service of SERVICES) {
      await page.goto(`/services/#${service.key}`);
      await page.waitForTimeout(150);
      // The last sections may not be able to scroll to the very top of a short page: then they must be visible.
      const top = await topOf(page, `#${service.key}`);
      const visible = await page.locator(`#${service.key}`).isVisible();
      expect(landedBelowHeader(top) || (visible && top >= 0), `${service.key} top ${top}px`).toBe(true);
    }
  });

  test("footer links reach anchors on another page", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/team/");
    await revealFooter(page);
    await page.locator('footer a[href="/services/#management-consulting"]').click();
    await page.waitForURL((u) => u.pathname === "/services/" && u.hash === "#management-consulting");
    await expect(page.locator("#management-consulting")).toBeInViewport();
    await revealFooter(page);
    await page.locator('footer a[href="/#about"]').click();
    await page.waitForURL((u) => u.pathname === "/" && u.hash === "#about");
    await expect(page.locator("#about")).toBeInViewport();
    expect(problems).toEqual([]);
  });
});

test.describe("legacy hash links from the static site", () => {
  const cases: Array<[string, string, string]> = [
    ["home", "/", ""],
    ["services", "/services/", ""],
    ["team", "/team/", ""],
    ["contact", "/contact/", ""],
    ...SERVICES.map((s): [string, string, string] => [s.key, "/services/", `#${s.key}`]),
    ["presence", "/", "#regional-stage"],
    ["regional-presence", "/", "#regional-stage"],
    ["privacy", "/", ""],
    ["terms", "/", ""],
    ["about", "/", "#about"],
    ["unknown-old-link", "/", "#unknown-old-link"],
  ];

  for (const [hash, path, expectedHash] of cases) {
    test(`/#${hash} → ${path}${expectedHash}`, async ({ page }) => {
      const problems = watchPage(page);
      await page.goto(`/#${hash}`);
      await page.waitForURL((u) => u.pathname === path && u.hash === expectedHash);
      await page.waitForLoadState("networkidle");
      if (expectedHash && expectedHash !== "#unknown-old-link") await expect(page.locator(expectedHash)).toBeInViewport();
      expect(problems).toEqual([]);
    });
  }

  test("a redirected old link leaves no extra Back-button step", async ({ page }) => {
    await page.goto("/team/");
    await page.goto("/#contact");
    await page.waitForURL((u) => u.pathname === "/contact/");
    await page.goBack();
    await page.waitForURL((u) => u.pathname === "/team/");
  });
});
