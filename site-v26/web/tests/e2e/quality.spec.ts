import { expect, test } from "@playwright/test";
import { ROUTES, watchPage } from "./helpers";

test.describe("page quality", () => {
  test("no console errors, failed requests or horizontal overflow on any page", async ({ page }) => {
    const problems = watchPage(page);
    for (const route of ROUTES) {
      await page.goto(route.path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${route.path} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    }
    expect(problems).toEqual([]);
  });

  test("keyboard: skip link first, then navigation, with visible focus", async ({ page }) => {
    await page.goto("/team/");
    await page.keyboard.press("Tab");
    const skip = page.locator("a.skip");
    await expect(skip).toBeFocused();
    const box = await skip.boundingBox();
    expect(box && box.x >= 0 && box.width > 0).toBe(true);
    await page.keyboard.press("Enter");
    await expect(page.locator("main#main")).toBeFocused();

    await page.goto("/team/");
    const order: string[] = [];
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      order.push(
        await page.evaluate(() => {
          const el = document.activeElement as HTMLElement;
          return `${el.textContent?.trim()}${getComputedStyle(el).outlineStyle === "none" ? " [no focus ring]" : ""}`;
        }),
      );
    }
    expect(order).toEqual(["Skip to content", "360 Five Group", "Home", "Services", "Our Team", "Contact Us"]);
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Enter");
    await page.waitForURL((u) => u.pathname === "/services/");
  });

  test("navigation links are at least 44px tall (touch targets)", async ({ page }) => {
    await page.goto("/");
    const heights = await page.locator('nav[aria-label="Main navigation"] a').evaluateAll((links) =>
      links.map((l) => l.getBoundingClientRect().height),
    );
    for (const h of heights) expect(h).toBeGreaterThanOrEqual(44);
  });
});
