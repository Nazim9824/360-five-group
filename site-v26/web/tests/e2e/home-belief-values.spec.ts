import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import path from "node:path";
import { HOME_BELIEF, HOME_VALUES } from "../../src/content/home";
import { watchPage } from "./helpers";
import { differences, measure, openNext, openStatic, type Part } from "./static-compare";

/*
 * Homepage Our Vision / Our Mission and Our Core Values (Phase 06E), compared with the approved static
 * sections (<section class="hx-section hx-belief"> and <section class="hx-section hx-values">, the 5th
 * and 6th sections of the homepage). Both sites use the same element structure, so one selector finds
 * the element on each. Compared: computed styles, each element's position and size, and the lines of
 * every text.
 */
const B = 'main[data-page="home"] > section:nth-of-type(5)';
const V = 'main[data-page="home"] > section:nth-of-type(6)';
const card = (n: number) => `${B} > div > article:nth-child(${n})`;
const value = (n: number) => `${V} > div > div > article:nth-child(${n})`;
const PARTS: Part[] = [
  { name: "belief section", sel: B },
  { name: "belief grid", sel: `${B} > div` },
  ...HOME_BELIEF.cards.flatMap((c, i) => [
    { name: `${c.key} card`, sel: card(i + 1) },
    { name: `${c.key} title`, sel: `${card(i + 1)} > h2` },
    { name: `${c.key} text`, sel: `${card(i + 1)} > p` },
  ]),
  { name: "values section", sel: V },
  { name: "values wrap", sel: `${V} > div` },
  { name: "values title", sel: `${V} > div > h2` },
  { name: "values grid", sel: `${V} > div > div` },
  ...HOME_VALUES.values.flatMap((v, i) => [
    { name: `${v.title} column`, sel: value(i + 1) },
    { name: `${v.title} illustration`, sel: `${value(i + 1)} > img` },
    { name: `${v.title} title`, sel: `${value(i + 1)} > h3` },
    { name: `${v.title} text`, sel: `${value(i + 1)} > p` },
  ]),
];
const TEXTS = PARTS.filter((p) => p.name.endsWith(" title") || p.name.endsWith(" text"));

const lines = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
  });

async function compare(staticPage: Page, nextPage: Page, label: string) {
  // Positions are measured from the section's own top: About Us above it was redesigned (UI Update 04).
  const out = differences(await measure(staticPage, PARTS, undefined, PARTS[0]!.sel), await measure(nextPage, PARTS, undefined, PARTS[0]!.sel), label);
  for (const { name, sel } of TEXTS) {
    const a = await lines(staticPage, sel);
    const b = await lines(nextPage, sel);
    if (a !== b) out.push(`${label} · ${name}: ${a} lines on the static site vs ${b} migrated`);
    const ta = await staticPage.locator(sel).textContent();
    const tb = await nextPage.locator(sel).textContent();
    if (ta !== tb) out.push(`${label} · ${name} text: static "${ta}" vs migrated "${tb}"`);
  }
  return out;
}

test.describe("homepage Vision, Mission and Core Values match the approved static site", () => {
  test("computed styles, positions, sizes and text lines", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "home");
    await openNext(page, "home");
    const mismatches = await compare(staticPage, page, `${page.viewportSize()!.width}px`);
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  test("just below, at and above each breakpoint", async ({ page, browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the widths are set by this test; once is enough");
    test.setTimeout(180_000);
    const staticPage = await browser.newPage();
    await openStatic(staticPage, "home");
    await openNext(page, "home");
    const mismatches: string[] = [];
    // Cards stack at 900; values stack, illustrations shrink and card text gets smaller at 760; gutters change at 1080, 430, 370.
    const widths = [1920, 1081, 1080, 1079, 901, 900, 899, 761, 760, 759, 431, 430, 429, 371, 370, 369, 320];
    for (const width of widths) {
      await staticPage.setViewportSize({ width, height: 900 });
      await page.setViewportSize({ width, height: 900 });
      mismatches.push(...(await compare(staticPage, page, `${width}px`)));
    }
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });
});

test.describe("homepage Vision, Mission and Core Values: content, illustrations and accessibility", () => {
  test("approved text in the approved elements and order", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/");
    for (const [i, c] of HOME_BELIEF.cards.entries()) {
      expect(await page.locator(`${card(i + 1)} > h2`).textContent()).toBe(c.title); // keeps "Our Vision " with its space
      await expect(page.locator(`${card(i + 1)} > p`)).toHaveText(c.text.text);
      await expect(page.locator(`${card(i + 1)} > p`)).toHaveAttribute("data-source", String(c.text.source));
    }
    await expect(page.locator(`${B} article`)).toHaveCount(2);
    await expect(page.locator(`${V} h2`)).toHaveText(HOME_VALUES.title.text);
    await expect(page.locator(`${V} h2`)).toHaveAttribute("data-source", String(HOME_VALUES.title.source));
    await expect(page.locator(`${V} article`)).toHaveCount(3);
    for (const [i, v] of HOME_VALUES.values.entries()) {
      await expect(page.locator(value(i + 1))).toHaveAttribute("data-source", String(v.source));
      await expect(page.locator(`${value(i + 1)} > h3`)).toHaveText(v.title);
      await expect(page.locator(`${value(i + 1)} > p`)).toHaveText(v.text);
      await expect(page.locator(`${value(i + 1)} > img`)).toHaveAttribute("alt", ""); // decorative, as on the static site
    }
    expect(problems).toEqual([]);
  });

  test("the three illustrations are the original files and are shown", async ({ page }) => {
    for (const v of HOME_VALUES.values) {
      const served = await page.request.get(v.motif);
      expect(served.status()).toBe(200);
      const original = readFileSync(path.resolve(__dirname, "../../../public", v.motif.slice(1)));
      expect(Buffer.from(await served.body()).equals(original), v.motif).toBe(true);
    }
    await openNext(page, "home");
    const imgs = page.locator(`${V} img`);
    await imgs.first().scrollIntoViewIfNeeded();
    const loaded = await imgs.evaluateAll((els) => Promise.all((els as HTMLImageElement[]).map((i) => i.decode().then(() => i.naturalWidth > 0))));
    expect(loaded).toEqual([true, true, true]);
  });

  test("no accessibility violations; nothing clipped (as on the static site); no overflow", async ({ page, browser }) => {
    await openNext(page, "home");
    for (const sel of [B, V]) {
      const result = await new AxeBuilder({ page }).include(sel).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
      expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    }
    // Nothing is cut off: no element hides content. (Tight-line-height titles let letters reach a little
    // outside their box, visibly, exactly as on the static site, so that is compared, not forbidden.)
    const scan = (p: Page) =>
      p.locator(`${B} *, ${V} *`).evaluateAll((els) =>
        els.map((e) => {
          const cs = getComputedStyle(e);
          const over = e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
          return { tag: e.tagName, text: e.textContent, hidden: over && (cs.overflowX !== "visible" || cs.overflowY !== "visible"), over };
        }),
      );
    const mine = await scan(page);
    expect(mine.filter((e) => e.hidden).map((e) => e.text)).toEqual([]);
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "home");
    const theirs = await scan(staticPage);
    await staticPage.close();
    expect(mine.map((e) => `${e.tag} ${e.over}`)).toEqual(theirs.map((e) => `${e.tag} ${e.over}`));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
