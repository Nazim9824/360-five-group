import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { SERVICES_CLOSE } from "../../src/content/services-page";
import { watchPage } from "./helpers";

/*
 * UI Update 17: the Services closing call to action as a near-black editorial banner
 * (REDESIGNED.servicesClose): the approved sentence large and centred in white, the words
 * "qualified and authorised local professionals" marked in brand red, and the red Contact Us button.
 * On desktop with a mouse the red marker is drawn from left to right, tied to the scroll position,
 * while the banner comes into view (ServicesClose.module.css; HighlightMark.tsx in browsers without
 * scroll-driven animations; without JavaScript the CSS still draws it). Touch screens, narrower
 * windows and reduced motion show it complete.
 * These tests run in their own windows, so they do not depend on the project.
 */
const BANNER = "[data-cta-banner]";
const RED = "rgb(215, 25, 32)";
const WHITE = "rgb(255, 255, 255)";
const NEAR_BLACK = "rgb(17, 17, 17)";
const WIDTHS = [1920, 1440, 1280, 1024, 768, 430, 390, 360, 320];

type Options = Parameters<Browser["newContext"]>[0];

async function openAt(browser: Browser, width: number, height: number, options: Options = {}) {
  const context = await browser.newContext({ viewport: { width, height }, ...options });
  const page = await context.newPage();
  await page.goto("/services/");
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
}

/** A browser without scroll-driven animations (for example Firefox): HighlightMark.tsx draws instead. */
const withoutScrollTimelines = (page: Page) =>
  page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = ((...args: [string] | [string, string]) =>
      args.join(":").includes("animation-timeline") ? false : supports(...(args as [string]))) as typeof CSS.supports;
    document.addEventListener("DOMContentLoaded", () => {
      const style = document.createElement("style");
      style.textContent = "[data-cta-banner] mark { animation: none !important; }";
      document.head.append(style);
    });
  });

type Mark = { drawn: number; paragraph: { x: number; y: number }; bannerHeight: number; mainBottom: number; hit: string };

/**
 * Scrolls so that `entered` of the banner is in the window (0 its top edge at the bottom of the
 * window, 1 its bottom edge there) and reports how much of the marker is drawn (0–100), where the
 * paragraph is within the banner, and what a click near the bottom of the window would reach.
 */
const markAt = async (page: Page, entered: number | "end", { script = true } = {}) => {
  await page.evaluate((f) => {
    const banner = document.querySelector<HTMLElement>("[data-cta-banner]")!;
    const top = banner.getBoundingClientRect().top + window.scrollY;
    const y = f === "end" ? document.documentElement.scrollHeight : top - window.innerHeight + f * banner.offsetHeight;
    window.scrollTo({ top: y, behavior: "instant" });
  }, entered);
  // Two frames for the styles to follow the scroll (without JavaScript the page runs no frame
  // callbacks, so a short wait instead).
  if (script) await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  else await page.waitForTimeout(150);
  return page.evaluate((): Mark => {
    const banner = document.querySelector<HTMLElement>("[data-cta-banner]")!;
    const mark = banner.querySelector("mark")!;
    const b = banner.getBoundingClientRect();
    const p = banner.querySelector("p")!.getBoundingClientRect();
    const el = document.elementFromPoint(window.innerWidth / 2, window.innerHeight - 5)!;
    return {
      drawn: Math.round(parseFloat(getComputedStyle(mark).backgroundSize)),
      paragraph: { x: Math.round(p.left - b.left), y: Math.round(p.top - b.top) },
      bannerHeight: Math.round(b.height),
      mainBottom: Math.round(document.querySelector("body > main")!.getBoundingClientRect().bottom),
      hit: el.closest("footer") ? "footer" : el.closest("[data-cta-banner]") ? "banner" : el.closest("main") ? "main" : el.tagName,
    };
  });
};

test.describe("UI Update 17: Services closing banner with a scroll-drawn red marker", () => {
  test.beforeEach(({ browserName }, info) => test.skip(browserName !== "chromium" || info.project.name !== "chromium-1440", "runs its own windows once"));

  test("approved content, unchanged; one Contact Us link; last section before the footer", async ({ browser }) => {
    const { context, page } = await openAt(browser, 1440, 900);
    const problems = watchPage(page);
    const banner = page.locator(BANNER);
    await expect(banner).toHaveCount(1);
    expect(await banner.evaluate((b) => b.tagName === "SECTION" && b.parentElement!.matches('main[data-page="services"]') && !b.nextElementSibling)).toBe(true);
    const p = banner.locator("p");
    await expect(p).toHaveCount(1);
    expect(await p.textContent()).toBe(SERVICES_CLOSE.lead.text); // exact, every character
    await expect(p).toHaveAttribute("data-source", String(SERVICES_CLOSE.lead.source));
    expect(await banner.locator("mark").allTextContents()).toEqual(["qualified and authorised local professionals"]);
    expect(SERVICES_CLOSE.lead.text).toContain(SERVICES_CLOSE.lead.highlight);
    // No heading, badge or subtitle; no picture; one link, the existing Contact Us button.
    await expect(banner.locator("h1, h2, h3, h4, img, picture, button")).toHaveCount(0);
    await expect(banner.locator("a")).toHaveCount(1);
    await expect(banner.locator("a")).toHaveAttribute("href", "/contact/");
    await expect(banner.locator("a")).toHaveText(SERVICES_CLOSE.action.label);
    await expect(banner.locator("a svg")).toHaveCount(1); // the existing arrow
    expect(problems).toEqual([]);
    await context.close();
  });

  test("full-width near-black banner, square edges, centred white text, solid red marker and button", async ({ browser }) => {
    const { context, page } = await openAt(browser, 1440, 900);
    const look = await page.locator(BANNER).evaluate((b) => {
      const cs = (e: Element) => getComputedStyle(e);
      const p = b.querySelector("p")!, m = b.querySelector("mark")!, a = b.querySelector("a")!;
      return {
        width: Math.round(b.getBoundingClientRect().width), page: document.documentElement.clientWidth,
        background: cs(b).backgroundColor, image: cs(b).backgroundImage, radius: cs(b).borderRadius, shadow: cs(b).boxShadow,
        color: cs(p).color, align: cs(p).textAlign, family: cs(p).fontFamily, size: parseFloat(cs(p).fontSize), weight: cs(p).fontWeight,
        markText: cs(m).color, markFill: cs(m).backgroundImage, markColour: cs(m).backgroundColor, markRadius: cs(m).borderRadius, markShadow: cs(m).boxShadow, markOutline: cs(m).outlineStyle,
        button: cs(a).backgroundColor, buttonText: cs(a).color, buttonRadius: parseFloat(cs(a).borderRadius), buttonHeight: a.getBoundingClientRect().height,
        buttonCentre: Math.round(a.getBoundingClientRect().left + a.getBoundingClientRect().width / 2), pageCentre: Math.round(document.documentElement.clientWidth / 2),
      };
    });
    expect(look).toMatchObject({ background: NEAR_BLACK, image: "none", radius: "0px", shadow: "none", color: WHITE, align: "center", weight: "500" });
    expect(look.width).toBe(look.page);
    expect(look.family).toMatch(/^"Inter Display"/);
    expect(look.size).toBeGreaterThanOrEqual(28);
    expect(look.size).toBeLessThanOrEqual(34);
    // The marker: one solid brand-red fill (a single-colour image so it can be drawn), white words.
    expect(look).toMatchObject({ markText: WHITE, markFill: `linear-gradient(${RED}, ${RED})`, markColour: "rgba(0, 0, 0, 0)", markRadius: "0px", markShadow: "none", markOutline: "none" });
    expect(look).toMatchObject({ button: RED, buttonText: WHITE });
    expect(look.buttonRadius).toBeGreaterThan(look.buttonHeight / 2 - 1); // pill
    expect(look.buttonHeight).toBeGreaterThanOrEqual(44);
    expect(Math.abs(look.buttonCentre - look.pageCentre)).toBeLessThanOrEqual(1);
    await context.close();
  });

  test("balanced wrapping: three lines on desktop and tablet, natural on phones; nothing clipped or overflowing", async ({ browser }) => {
    for (const width of WIDTHS) {
      const touch = width < 1024;
      const { context, page } = await openAt(browser, width, 900, touch ? { hasTouch: true, isMobile: true } : {});
      const r = await page.locator(BANNER).evaluate((b) => {
        const p = b.querySelector("p")!;
        const range = document.createRange();
        range.selectNodeContents(p);
        const lines = new Set([...range.getClientRects()].map((x) => Math.round(x.top))).size;
        const pr = p.getBoundingClientRect();
        const inside = [...b.querySelector("mark")!.getClientRects()].every((x) => x.left >= pr.left - 1 && x.right <= pr.right + 1);
        return { lines, inside, newlines: p.textContent!.includes("\n"), overflow: document.documentElement.scrollWidth - window.innerWidth };
      });
      expect(r.overflow, `${width}px`).toBeLessThanOrEqual(0);
      expect(r.inside, `${width}px: the marker stays within the text`).toBe(true);
      expect(r.newlines).toBe(false); // no hard line breaks
      if (width >= 768) expect(r.lines, `${width}px`).toBe(3);
      else expect(r.lines, `${width}px`).toBeLessThanOrEqual(8);
      await context.close();
    }
  });

  for (const engine of ["CSS scroll-driven animation", "CSS only, without JavaScript", "script fallback"] as const) {
    test(`desktop: the marker is drawn left to right with the scroll, both ways, without moving the text (${engine})`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: engine !== "CSS only, without JavaScript" });
      const page = await context.newPage();
      if (engine === "script fallback") await withoutScrollTimelines(page);
      const problems = watchPage(page);
      const at = (f: number | "end") => markAt(page, f, { script: engine !== "CSS only, without JavaScript" });
      await page.goto("/services/");
      await page.evaluate(() => document.fonts.ready);
      if (engine !== "script fallback") expect(await page.locator(`${BANNER} mark`).evaluate((m) => getComputedStyle(m).animationName)).not.toBe("none");
      else expect(await page.locator(`${BANNER} mark`).evaluate((m) => getComputedStyle(m).animationName)).toBe("none");
      // Further up the page, and as the banner first comes in: the words are there, the marker not yet.
      const away = await at(-1);
      expect(away.drawn).toBe(0);
      const before = await at(0.5);
      expect(before.drawn).toBe(0);
      // Part of the way: part of the marker, more the further the scroll.
      const a = await at(0.7);
      const b = await at(0.85);
      expect(a.drawn).toBeGreaterThan(0);
      expect(b.drawn).toBeGreaterThan(a.drawn);
      expect(b.drawn).toBeLessThan(100);
      // Complete once the whole banner is in view, which is where the footer reveal would begin.
      const done = await at(1);
      expect(done.drawn).toBe(100);
      expect(done.mainBottom).toBe(900);
      // It stays complete on the way to the footer and at the very end.
      expect((await at(1.4)).drawn).toBe(100);
      expect((await at("end")).drawn).toBe(100);
      // Back up: the same states in reverse.
      expect((await at(0.85)).drawn).toBe(b.drawn);
      expect((await at(0.7)).drawn).toBe(a.drawn);
      expect((await at(0.5)).drawn).toBe(0);
      // The text never moves within the banner, and the banner keeps its height.
      for (const s of [away, before, a, b, done]) {
        expect(s.paragraph).toEqual(before.paragraph);
        expect(s.bannerHeight).toBe(before.bannerHeight);
      }
      // (With JavaScript switched off the browser reports the site's scripts as not loaded; nothing else.)
      expect(problems.filter((m) => !(engine === "CSS only, without JavaScript" && /\.js csp$/.test(m)))).toEqual([]);
      await context.close();
    });
  }

  const complete: Array<[string, number, number, Options]> = [
    ["phone (touch)", 390, 844, { hasTouch: true, isMobile: true }],
    ["small phone (touch)", 320, 640, { hasTouch: true, isMobile: true }],
    ["tablet (touch)", 768, 1024, { hasTouch: true, isMobile: true }],
    ["desktop with reduced motion", 1440, 900, { reducedMotion: "reduce" }],
  ];
  for (const [name, width, height, options] of complete) {
    test(`${name}: the marker is shown complete, wherever the banner is`, async ({ browser }) => {
      const { context, page } = await openAt(browser, width, height, options);
      for (const f of [0.3, 0.6, 1]) {
        expect((await markAt(page, f)).drawn, `${name} at ${f}`).toBe(100);
      }
      await expect(page.locator(`${BANNER} p`)).toBeVisible();
      await context.close();
    });
  }

  test("reduced motion with the script fallback: complete as well", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await withoutScrollTimelines(page);
    await page.goto("/services/");
    expect((await markAt(page, 0.6)).drawn).toBe(100);
    await context.close();
  });

  test("Contact Us button: deeper red on hover, white focus ring on the dark banner, opens Contact Us", async ({ browser }) => {
    const { context, page } = await openAt(browser, 1440, 900);
    const button = page.locator(`${BANNER} a`);
    await markAt(page, 1.2);
    await button.hover();
    await expect.poll(() => button.evaluate((a) => getComputedStyle(a).backgroundColor)).toBe("rgb(168, 13, 22)");
    await page.mouse.move(5, 5);
    await expect.poll(() => button.evaluate((a) => getComputedStyle(a).backgroundColor)).toBe(RED);
    await page.keyboard.press("Shift");
    await button.focus();
    const ring = await button.evaluate((a) => ({ visible: a.matches(":focus-visible"), style: getComputedStyle(a).outlineStyle, width: getComputedStyle(a).outlineWidth, colour: getComputedStyle(a).outlineColor }));
    expect(ring).toEqual({ visible: true, style: "solid", width: "2px", colour: WHITE });
    await page.keyboard.press("Enter");
    await page.waitForURL((u) => u.pathname === "/contact/");
    await expect(page.locator('main[data-page="contact"]')).toHaveCount(1);
    await context.close();
  });

  test("with the footer curtain reveal: the banner is part of the opaque page; the footer only shows after it", async ({ browser }) => {
    const { context, page } = await openAt(browser, 1440, 900);
    await expect(page.locator("html[data-footer-reveal]")).toHaveCount(1);
    const done = await markAt(page, 1);
    expect(done).toMatchObject({ drawn: 100, mainBottom: 900, hit: "banner" }); // nothing shows through
    const later = await markAt(page, 1.3);
    expect(later.mainBottom).toBeLessThan(900);
    expect(later.hit).toBe("footer"); // the footer appears below the banner, after the marker is done
    expect(await page.locator(BANNER).evaluate((b) => b.closest("main") !== null && getComputedStyle(b).position)).toBe("static");
    const end = await markAt(page, "end");
    expect(end.hit).toBe("footer");
    await context.close();
  });

  for (const f of [0.75, 1]) {
    test(`no accessibility violations in the banner (marker ${f === 1 ? "complete" : "half drawn"})`, async ({ browser }) => {
      const { context, page } = await openAt(browser, 1440, 900);
      await markAt(page, f);
      const result = await new AxeBuilder({ page }).include(BANNER).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
      expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
      await context.close();
    });
  }
});
