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
    const phone = await page.locator('button[aria-controls="nav"]').isVisible();
    const focused = () =>
      page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const name = el.getAttribute("aria-label") ?? el.textContent?.trim();
        return `${name}${getComputedStyle(el).outlineStyle === "none" ? " [no focus ring]" : ""}`;
      });
    const order: string[] = [];
    // Phones: the navigation is behind the "Open menu" button (as on the static site).
    for (let i = 0; i < (phone ? 3 : 6); i++) {
      await page.keyboard.press("Tab");
      order.push(await focused());
    }
    if (phone) {
      await page.keyboard.press("Enter");
      for (let i = 0; i < 4; i++) {
        await page.keyboard.press("Tab");
        order.push(await focused());
      }
    }
    const nav = ["Home", "Services", "Our Team", "Contact Us"];
    expect(order).toEqual(["Skip to content", "360 Five Group home", ...(phone ? ["Open menu"] : []), ...nav]);
    // Back to the Services menu: Enter opens it, Tab moves into it, Enter follows the link.
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    expect(await focused()).toBe("Services");
    await page.keyboard.press("Enter");
    await expect(page.locator('nav[aria-label="Main navigation"] details')).toHaveAttribute("open", "");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.waitForURL((u) => u.pathname === "/services/");
  });

  test("header targets: at least 24x24px everywhere, and 42px or more in the phone menu", async ({ page }) => {
    await page.goto("/");
    const toggle = page.locator('button[aria-controls="nav"]');
    const phone = await toggle.isVisible();
    if (phone) {
      await toggle.click();
      await page.waitForTimeout(300); // UI Update 09: the phone menu slides in over .18s
    }
    await page.locator('nav[aria-label="Main navigation"] summary').click();
    const targets = await page.locator("body > header").evaluate((header) =>
      [...header.querySelectorAll<HTMLElement>("a, button, summary")]
        .filter((e) => e.getClientRects().length > 0)
        .map((e) => {
          const r = e.getBoundingClientRect();
          return {
            name: (e.getAttribute("aria-label") ?? e.textContent ?? "").trim(),
            menu: !!e.closest("#nav") || e.matches('button[aria-controls="nav"]'),
            width: r.width,
            height: r.height,
          };
        }),
    );
    expect(targets.length).toBeGreaterThan(phone ? 12 : 10);
    // WCAG 2.2 AA (2.5.8 target size, minimum).
    for (const t of targets) {
      expect(t.width, t.name).toBeGreaterThanOrEqual(24);
      expect(t.height, t.name).toBeGreaterThanOrEqual(24);
    }
    // Phone menu, as on the static site: menu rows and the menu button 44px or more, the Contact Us
    // button 42px. (The 35px "Services" link of the menu's intro card was removed in UI Update 01.)
    if (phone) for (const t of targets.filter((x) => x.menu)) expect(t.height, t.name).toBeGreaterThanOrEqual(t.name === "Contact Us" ? 42 : 44);
  });
});
