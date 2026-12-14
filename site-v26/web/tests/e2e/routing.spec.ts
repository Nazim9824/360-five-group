import { expect, test } from "@playwright/test";
import { ROUTES, navigateWithHeader, watchPage } from "./helpers";

test.describe("routes", () => {
  for (const route of ROUTES) {
    test(`direct access and refresh: ${route.path}`, async ({ page }) => {
      const problems = watchPage(page);
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(route.title);
      await expect(page.locator("h1")).toHaveText(route.h1);
      const nav = page.locator(`nav[aria-label="Main navigation"]`);
      if (route.path === "/services/") {
        // The Services menu has no link to /services/ itself since UI Update 01 (its intro card was
        // removed), so the page is marked on the menu's summary, and no link is marked.
        await expect(nav.locator("summary")).toHaveAttribute("aria-current", "page");
        await expect(nav.locator(`a[aria-current="page"]`)).toHaveCount(0);
      } else {
        await expect(nav.locator(`a[aria-current="page"]`)).toHaveAttribute("href", route.path);
      }
      await page.reload();
      expect(new URL(page.url()).pathname).toBe(route.path);
      await expect(page.locator("h1")).toHaveText(route.h1);
      expect(problems).toEqual([]);
    });
  }

  test("header navigation between all pages, without full page reloads", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/");
    await page.evaluate(() => ((window as unknown as { __stayed: boolean }).__stayed = true));
    for (const route of [ROUTES[1], ROUTES[2], ROUTES[3], ROUTES[0]]) {
      await navigateWithHeader(page, route.path);
      await page.waitForURL((u) => u.pathname === route.path);
      await expect(page.locator("h1")).toHaveText(route.h1);
      await expect(page).toHaveTitle(route.title);
    }
    expect(await page.evaluate(() => (window as unknown as { __stayed?: boolean }).__stayed)).toBe(true);
    expect(problems).toEqual([]);
  });

  test("browser Back and Forward", async ({ page }) => {
    await page.goto("/");
    for (const route of [ROUTES[1], ROUTES[2], ROUTES[3]]) {
      await navigateWithHeader(page, route.path);
      await page.waitForURL((u) => u.pathname === route.path);
    }
    for (const expected of ["/team/", "/services/", "/"]) {
      await page.goBack();
      await page.waitForURL((u) => u.pathname === expected);
    }
    await page.goForward();
    await page.waitForURL((u) => u.pathname === "/services/");
    await expect(page.locator("h1")).toHaveText(ROUTES[1].h1);
  });

  test("addresses without a trailing slash redirect to the slash form", async ({ page }) => {
    for (const path of ["/services", "/team", "/contact"]) {
      const response = await page.goto(path);
      expect(new URL(page.url()).pathname).toBe(`${path}/`);
      expect(response?.request().redirectedFrom()).not.toBeNull();
    }
  });

  test("a malformed #part does not stop the page (engineering audit H1)", async ({ page }) => {
    // decodeURIComponent("%") throws; before the fix the uncaught error emptied every page.
    const problems = watchPage(page);
    for (const route of ROUTES) {
      await page.goto(`${route.path}#%E0%A4%A`);
      await expect(page.locator("h1")).toHaveText(route.h1);
      await expect(page.locator("body > header")).toBeVisible();
      await expect(page.locator("footer")).toBeAttached();
    }
    expect(problems).toEqual([]);
    // Navigation still works afterwards.
    await page.goto("/#%");
    await navigateWithHeader(page, "/contact/");
    await page.waitForURL((u) => u.pathname === "/contact/");
    await expect(page.locator("h1")).toHaveText(ROUTES[3].h1);
  });

  test("unknown address returns 404 with the exported 404 page", async ({ page }) => {
    const response = await page.goto("/no-such-page/");
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveText("Page not found");
  });

  test("search engines are asked not to index the site", async ({ page, request }) => {
    const response = await page.goto("/services/");
    expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toContain("Disallow: /");
  });
});
