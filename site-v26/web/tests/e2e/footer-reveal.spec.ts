import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { watchPage } from "./helpers";

/*
 * UI Update 16: the footer curtain reveal (FooterReveal.tsx + base.css). On desktop with a mouse,
 * when the whole footer fits below the header, the footer waits pinned to the bottom of the window
 * behind the opaque page content, which scrolls up off it; the last screen of scroll uncovers it.
 * Everywhere else (touch screens, narrower or shorter windows, reduced motion, no JavaScript) the
 * footer scrolls normally. These tests run in their own windows, so they do not depend on the project.
 */
const PAGES = ["/", "/services/", "/team/", "/contact/"];
const ON = "html[data-footer-reveal]";

type State = { footerTop: number; footerBottom: number; mainBottom: number; hit: string };

async function openAt(browser: Browser, path: string, width: number, height: number, options: Parameters<Browser["newContext"]>[0] = {}) {
  const context = await browser.newContext({ viewport: { width, height }, ...options });
  const page = await context.newPage();
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
}

const metrics = (page: Page) =>
  page.evaluate(() => ({
    footer: document.querySelector<HTMLElement>("body > footer")!.offsetHeight,
    max: document.documentElement.scrollHeight - window.innerHeight,
    height: document.documentElement.scrollHeight,
  }));

/** Scrolls to `y` and reports where the footer and the page content are, and what a click would hit. */
const stateAt = (page: Page, y: number | "end") =>
  page.evaluate(async (top): Promise<State> => {
    window.scrollTo({ top: top === "end" ? document.documentElement.scrollHeight : top, behavior: "instant" });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const f = document.querySelector("body > footer")!.getBoundingClientRect();
    const m = document.querySelector("body > main")!.getBoundingClientRect();
    const el = document.elementFromPoint(window.innerWidth / 2, Math.min(window.innerHeight - 5, Math.max(f.top + 5, 120)))!;
    return { footerTop: Math.round(f.top), footerBottom: Math.round(f.bottom), mainBottom: Math.round(m.bottom), hit: el.closest("footer") ? "footer" : el.closest("main") ? "main" : el.tagName };
  }, y);

test.describe("UI Update 16: footer curtain reveal", () => {
  test.beforeEach(({ browserName }, info) => test.skip(browserName !== "chromium" || info.project.name !== "chromium-1440", "runs its own windows once"));

  for (const path of PAGES) {
    test(`${path}: the page lifts off a pinned footer, tied to the scroll, both ways; nothing below it`, async ({ browser }) => {
      const { context, page } = await openAt(browser, path, 1440, 900);
      const problems = watchPage(page);
      await expect(page.locator(ON)).toHaveCount(1);
      await stateAt(page, "end"); // the page reaches its full length (the homepage About animation sets it)
      const { footer, max, height } = await metrics(page);
      const pinned = { footerTop: 900 - footer, footerBottom: 900 };
      // Before: the footer waits behind the page; a click there reaches the page, not the footer.
      // (The page's lower edge is 100px below the window, give or take 1px: section heights can have
      // fractions of a pixel, e.g. the Services page since UI Update 19, and positions are rounded.)
      const coveredBy100 = (s: State) => {
        expect(s).toMatchObject({ ...pinned, hit: "main" });
        expect(Math.abs(s.mainBottom - 1000)).toBeLessThanOrEqual(1);
      };
      coveredBy100(await stateAt(page, max - footer - 100));
      // Partly revealed: the footer has not moved; the page's lower edge has moved up over it.
      const partial = await stateAt(page, max - Math.round(footer / 2));
      expect(partial).toMatchObject(pinned);
      expect(partial.mainBottom).toBeGreaterThan(pinned.footerTop);
      expect(partial.mainBottom).toBeLessThan(900);
      // Fully revealed at the end: the page ends where the footer starts (within the same 1px rounding).
      const full = await stateAt(page, max);
      expect(full).toMatchObject({ ...pinned, hit: "footer" });
      expect(Math.abs(full.mainBottom - pinned.footerTop)).toBeLessThanOrEqual(1);
      // Scrolling back up covers it again.
      coveredBy100(await stateAt(page, max - footer - 100));
      // The same page length as with the normal footer: no space added below it.
      const normalHeight = await page.evaluate(() => {
        document.documentElement.removeAttribute("data-footer-reveal");
        const h = document.documentElement.scrollHeight;
        document.documentElement.setAttribute("data-footer-reveal", "");
        return h;
      });
      expect(normalHeight).toBe(height);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBe(0);
      expect(problems).toEqual([]);
      await context.close();
    });
  }

  test("on only on desktop with a mouse when the whole footer fits below the header", async ({ browser }) => {
    const cases: [number, number, boolean][] = [
      [1920, 1080, true], [1440, 900, true], [1280, 900, true], [1024, 768, true],
      [1440, 700, false], [1280, 800, false], [1024, 600, false], // footer taller than the space below the header
      [768, 1024, false], [430, 932, false], [390, 844, false], [360, 740, false], [320, 568, false], // narrower than 1024px
    ];
    for (const [w, h, on] of cases) {
      const { context, page } = await openAt(browser, "/", w, h);
      await expect(page.locator(ON), `${w}x${h}`).toHaveCount(on ? 1 : 0);
      const fits = await page.evaluate(() => document.querySelector<HTMLElement>("body > footer")!.offsetHeight <= window.innerHeight - document.querySelector<HTMLElement>("body > header")!.offsetHeight);
      if (w >= 1024) expect(fits, `${w}x${h}`).toBe(on);
      // Off: the normal footer, in the page flow.
      if (!on) expect(await page.locator("body > footer").evaluate((f) => getComputedStyle(f).position)).toBe("static");
      await context.close();
    }
  });

  test("off on touch screens, with reduced motion and without JavaScript; resizing switches it", async ({ browser }) => {
    for (const options of [{ isMobile: true, hasTouch: true }, { reducedMotion: "reduce" as const }, { javaScriptEnabled: false }]) {
      const { context, page } = await openAt(browser, "/", 1440, 900, options);
      await expect(page.locator(ON)).toHaveCount(0);
      expect(await page.locator("body > footer").evaluate((f) => getComputedStyle(f).position)).toBe("static");
      await context.close();
    }
    const { context, page } = await openAt(browser, "/", 1440, 900);
    await expect(page.locator(ON)).toHaveCount(1);
    await page.setViewportSize({ width: 1440, height: 700 });
    await expect(page.locator(ON)).toHaveCount(0);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator(ON)).toHaveCount(1);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(ON)).toHaveCount(0);
    await context.close();
  });

  test("keyboard: Tab into the footer brings the whole footer into view; every link reachable", async ({ browser }) => {
    const { context, page } = await openAt(browser, "/contact/", 1440, 900);
    await expect(page.locator(ON)).toHaveCount(1);
    // Focus the last control in the page content (since UI Update 20 the website link), then Tab into the footer.
    await page.locator("main a").last().focus();
    await page.keyboard.press("Tab");
    const focused = page.locator("body > footer :focus");
    await expect(focused).toHaveCount(1);
    const { max } = await metrics(page);
    await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(max);
    expect(await focused.evaluate((el) => document.elementFromPoint(el.getBoundingClientRect().left + 2, el.getBoundingClientRect().top + 2)?.closest("footer") !== null)).toBe(true);
    // Every footer link and button can be reached with Tab, and each is uncovered when it is.
    const count = await page.locator("body > footer :is(a, button):visible").count();
    for (let i = 1; i < count; i++) {
      await page.keyboard.press("Tab");
      const el = page.locator("body > footer :focus");
      await expect(el).toHaveCount(1);
      expect(await el.evaluate((e) => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest("footer") !== null; })).toBe(true);
    }
    await context.close();
  });

  test("footer links and back to top work; Back, Forward and refresh keep the reveal", async ({ browser }) => {
    const { context, page } = await openAt(browser, "/", 1440, 900);
    await stateAt(page, "end");
    await page.locator('body > footer a[href="/contact/"]').first().click();
    await expect(page).toHaveURL(/\/contact\/$/);
    await expect(page.locator('main[data-page="contact"]')).toHaveCount(1);
    await expect(page.locator(ON)).toHaveCount(1);
    await page.goBack();
    await expect(page.locator('main[data-page="home"]')).toHaveCount(1);
    await expect(page.locator(ON)).toHaveCount(1);
    await page.goForward();
    await expect(page.locator('main[data-page="contact"]')).toHaveCount(1);
    await page.reload();
    await expect(page.locator(ON)).toHaveCount(1);
    await stateAt(page, "end");
    await page.locator("body > footer [data-back-to-top]").click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator("[data-site-logo]")).toBeFocused();
    // At the top the footer is covered: a click in its area reaches the page.
    expect((await stateAt(page, 0)).hit).not.toBe("footer");
    await context.close();
  });

  test("the About scroll animation and the Associate Partners pointer still work with it on", async ({ browser }) => {
    const { context, page } = await openAt(browser, "/", 1440, 900);
    await expect(page.locator(ON)).toHaveCount(1);
    await expect(page.locator("section[data-motion]")).toHaveAttribute("data-motion", "pinned");
    await context.close();
    const team = await openAt(browser, "/team/", 1440, 900);
    const card = team.page.locator("[data-partner-grid] ol > li").nth(1);
    await card.scrollIntoViewIfNeeded();
    await card.hover();
    await expect.poll(() => team.page.locator("[data-partner-cursor]").evaluate((c) => getComputedStyle(c).opacity)).toBe("1");
    await team.context.close();
  });

  test("no accessibility violations with the footer fully revealed; it stays one <footer> after <main>", async ({ browser }) => {
    const { context, page } = await openAt(browser, "/services/", 1440, 900);
    await stateAt(page, "end");
    expect(await page.evaluate(() => [...document.body.children].filter((e) => ["MAIN", "FOOTER"].includes(e.tagName)).map((e) => e.tagName))).toEqual(["MAIN", "FOOTER"]);
    const result = await new AxeBuilder({ page }).include("body > footer").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    await context.close();
  });
});
