import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { HOME_ABOUT } from "../../src/content/home";
import { watchPage } from "./helpers";

/*
 * UI Update 04: homepage About Us scroll-driven picture reveal (ScrollMediaReveal).
 * Stage 1: the picture starts full width, with the text hidden under it. Stage 2: scrolling shrinks
 * it into its place, uncovering the text; scrolling back reverses it. Stage 3: picture and text side
 * by side (wide screens) or the text below the picture (900px and narrower). Stage 4: the promise
 * statement below the whole layout. Reduced motion: the final layout, still.
 */
const S = "#about";
const WIDTHS = [1440, 1024, 768, 430, 390, 360, 320];

type State = { mode: string; scale: number; left: number; right: number; opacity: number; overflow: number; scrollY: number };

const state = (page: Page): Promise<State> =>
  page.evaluate((s) => {
    const section = document.querySelector<HTMLElement>(s)!;
    const media = section.querySelector<HTMLElement>("[class*=media]")!;
    const copy = section.querySelector<HTMLElement>("[class*=copy]")!;
    const r = media.getBoundingClientRect();
    const m = new DOMMatrix(getComputedStyle(media).transform === "none" ? undefined : getComputedStyle(media).transform);
    return {
      mode: section.dataset.motion ?? "",
      scale: Math.round(m.a * 1000) / 1000,
      left: Math.round(r.left),
      right: Math.round(r.right),
      opacity: Number(getComputedStyle(copy).opacity),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      scrollY: Math.round(window.scrollY),
    };
  }, S);

/** Scroll positions from just before the section to just after it, in equal steps. */
async function positions(page: Page, steps: number) {
  const { top, height } = await page.evaluate((s) => {
    const el = document.querySelector<HTMLElement>(s)!;
    return { top: el.getBoundingClientRect().top + window.scrollY, height: el.offsetHeight };
  }, S);
  const vh = page.viewportSize()!.height;
  return Array.from({ length: steps + 1 }, (_, i) => Math.round(top - vh + ((height + vh * 0.5) * i) / steps));
}

async function at(page: Page, y: number) {
  // Jump straight there (the site scrolls smoothly by default).
  await page.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
  // Wait two animation frames so the page has drawn the new position.
  await page.evaluate(() => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
  return state(page);
}

test.describe("homepage About Us scroll reveal (UI Update 04)", () => {
  test("forward and reverse scrolling at every width from 1440 to 320px", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the widths are set by this test; once is enough");
    test.setTimeout(120_000);
    const problems = watchPage(page);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: width >= 1024 ? 900 : 844 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      const at_ = `${width}px`;
      // Wait until the page script has set the animation up (the section is measured in that state).
      await page.waitForFunction((s) => document.querySelector<HTMLElement>(s)?.dataset.motion !== "off", S);
      const ys = await positions(page, 24);
      const forward: State[] = [];
      for (const y of ys) forward.push(await at(page, y));
      expect(forward[0]!.mode, at_).toBe(width >= 1024 ? "pinned" : "flow");
      // Stage 1: full width, text hidden.
      expect(forward[0]!.scale, at_).toBeGreaterThan(1.05);
      expect(forward[0]!.left, at_).toBeLessThanOrEqual(0);
      expect(forward[0]!.right, at_).toBeGreaterThanOrEqual(width);
      expect(forward[0]!.opacity, at_).toBe(0);
      // Stage 2: continuous — the picture only ever shrinks while scrolling down, the text only appears.
      for (let i = 1; i < forward.length; i++) {
        expect(forward[i]!.scale, `${at_} step ${i}`).toBeLessThanOrEqual(forward[i - 1]!.scale + 0.0005);
        expect(forward[i]!.opacity, `${at_} step ${i}`).toBeGreaterThanOrEqual(forward[i - 1]!.opacity - 0.0005);
        expect(forward[i]!.overflow, `${at_} step ${i}`).toBeLessThanOrEqual(0);
      }
      // Several steps in between (a scroll-driven change, not a jump).
      expect(forward.filter((s) => s.scale > 1.001 && s.scale < forward[0]!.scale - 0.001).length, at_).toBeGreaterThanOrEqual(3);
      // Stage 3: in place, text shown.
      expect(forward.at(-1)!.scale, at_).toBe(1);
      expect(forward.at(-1)!.opacity, at_).toBe(1);
      // Reverse: scrolling back up returns through the same states.
      const backward: State[] = [];
      for (const y of [...ys].reverse()) backward.push(await at(page, y));
      backward.reverse();
      for (let i = 0; i < ys.length; i++) {
        expect(Math.abs(backward[i]!.scale - forward[i]!.scale), `${at_} reverse step ${i}`).toBeLessThan(0.002);
        expect(Math.abs(backward[i]!.opacity - forward[i]!.opacity), `${at_} reverse step ${i}`).toBeLessThan(0.002);
      }
    }
    expect(problems).toEqual([]);
  });

  test("final layout: picture left and text right (wide), text below (narrow); statement below everything", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the widths are set by this test; once is enough");
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      await page.locator(`${S} p[data-source="${HOME_ABOUT.promise.source}"]`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(100);
      const r = await page.evaluate((s) => {
        const box = (sel: string) => document.querySelector(`${s} ${sel}`)!.getBoundingClientRect().toJSON() as DOMRect;
        const wrap = box("[class*=layout]");
        const slot = box("[class*=slot]");
        const copy = box("[class*=copy]");
        const statement = box("p[data-source='6']");
        const img = document.querySelector<HTMLImageElement>(`${s} img`)!;
        const clipped = [...document.querySelectorAll<HTMLElement>(`${s} h2, ${s} p`)].some((e) => e.scrollWidth > e.clientWidth + 1);
        return { wrap, slot, copy, statement, ratio: slot.width / slot.height, img: { src: img.getAttribute("src"), alt: img.alt, w: img.naturalWidth }, clipped, overflow: document.documentElement.scrollWidth - window.innerWidth, transform: getComputedStyle(document.querySelector(`${s} [class*=media]`)!).transform };
      }, S);
      const at_ = `${width}px`;
      expect(r.transform, at_).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
      expect(r.img, at_).toEqual({ src: HOME_ABOUT.image.src, alt: HOME_ABOUT.image.alt, w: HOME_ABOUT.image.width });
      expect(Math.abs(r.ratio - HOME_ABOUT.image.width / HOME_ABOUT.image.height), at_).toBeLessThan(0.02); // original proportions
      if (width > 900) {
        expect(r.slot.left, at_).toBeCloseTo(r.wrap.left, 0);
        expect(r.slot.width / r.wrap.width, at_).toBeGreaterThan(0.4);
        expect(r.slot.width / r.wrap.width, at_).toBeLessThan(0.6);
        expect(r.copy.left, at_).toBeGreaterThan(r.slot.right);
      } else {
        expect(r.copy.top, at_).toBeGreaterThanOrEqual(r.slot.bottom);
        expect(r.slot.width, at_).toBeCloseTo(r.wrap.width, 0);
      }
      expect(r.statement.top, at_).toBeGreaterThan(Math.max(r.slot.bottom, r.copy.bottom));
      expect(r.statement.left, at_).toBeCloseTo(r.wrap.left, 0);
      expect(r.statement.right, at_).toBeCloseTo(r.wrap.right, 0); // full width of the content area
      expect(r.clipped, at_).toBe(false);
      expect(r.overflow, at_).toBeLessThanOrEqual(0);
    }
  });

  test("no scroll trapping: wheel scrolling moves through the section into Services", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium-1440", "desktop wheel scrolling");
    await page.goto("/");
    await page.mouse.move(700, 500);
    let last = 0;
    for (let i = 0; i < 40; i++) {
      await page.mouse.wheel(0, 200);
      await page.waitForTimeout(30);
      const y = await page.evaluate(() => window.scrollY);
      expect(y).toBeGreaterThan(last); // every wheel step scrolls the page
      last = y;
      if (await page.locator("#home-services h2").isVisible() && (await page.locator("#home-services h2").boundingBox())!.y < 600) break;
    }
    await expect(page.locator("#home-services h2")).toBeInViewport();
    expect((await state(page)).scale).toBe(1);
  });

  test("touch scrolling on a phone drives the animation", async ({ browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "runs once, with its own phone");
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, baseURL: info.project.use.baseURL });
    const page = await context.newPage();
    await page.goto("/");
    const top = await page.evaluate(() => document.querySelector<HTMLElement>("#about")!.getBoundingClientRect().top + window.scrollY);
    await page.evaluate((y) => window.scrollTo({ top: y - 700, behavior: "instant" }), top);
    await page.waitForTimeout(100);
    const before = await state(page);
    const cdp = await context.newCDPSession(page);
    const seen: number[] = [before.scale];
    for (let i = 0; i < 6; i++) {
      // A finger drags upwards by 250px in small moves, then lifts.
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 200, y: 650 }] });
      for (let m = 1; m <= 10; m++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 200, y: 650 - m * 25 }] });
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForTimeout(120);
      seen.push((await state(page)).scale);
    }
    expect(before.mode).toBe("flow");
    expect(before.scale).toBeGreaterThan(1.05);
    expect(seen.at(-1)).toBe(1);
    expect(new Set(seen.map((s) => s.toFixed(2))).size).toBeGreaterThanOrEqual(3); // passed through in-between sizes
    expect((await state(page)).overflow).toBeLessThanOrEqual(0);
    await context.close();
  });

  test("reduced motion: the final layout, still, with nothing pinned", async ({ browser }, info) => {
    const context = await browser.newContext({ viewport: info.project.use.viewport!, reducedMotion: "reduce", baseURL: info.project.use.baseURL });
    const page = await context.newPage();
    await page.goto("/");
    for (const y of await positions(page, 6)) {
      const s = await at(page, y);
      expect(s.mode).toBe("off");
      expect(s.scale).toBe(1);
      expect(s.opacity).toBe(1);
    }
    expect(await page.evaluate((s) => getComputedStyle(document.querySelector(`${s} [class*=stage]`)!).position, S)).toBe("static");
    await context.close();
  });

  test("no accessibility violations in the section (final state)", async ({ page }) => {
    await page.goto("/");
    await page.locator(`${S} p[data-source="${HOME_ABOUT.promise.source}"]`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);
    const results = await new AxeBuilder({ page }).include(S).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});
