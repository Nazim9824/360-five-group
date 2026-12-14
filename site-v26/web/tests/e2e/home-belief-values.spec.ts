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
 * the element on each.
 *
 * UI Update 10 redesigned the Vision and Mission cards (REDESIGNED.homeBelief): their colours, icons
 * and heights are tested in the last group below. With the static site, their words and the number of
 * lines of each title and text are still compared, and Core Values is compared in full (computed
 * styles, positions measured from its own top, sizes and text lines).
 */
const B = 'main[data-page="home"] > section:nth-of-type(5)';
const V = 'main[data-page="home"] > section:nth-of-type(6)';
const card = (n: number) => `${B} > div > article:nth-child(${n})`;
const value = (n: number) => `${V} > div > div > article:nth-child(${n})`;
const BELIEF_TEXTS: Part[] = HOME_BELIEF.cards.flatMap((c, i) => [
  { name: `${c.key} title`, sel: `${card(i + 1)} > h2` },
  { name: `${c.key} text`, sel: `${card(i + 1)} > p` },
]);
const PARTS: Part[] = [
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
const TEXTS = [...BELIEF_TEXTS, ...PARTS.filter((p) => p.name.endsWith(" title") || p.name.endsWith(" text"))];

const lines = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
  });

async function compare(staticPage: Page, nextPage: Page, label: string) {
  // Positions are measured from Core Values' own top: the sections above it were redesigned (UI Updates 04 and 10).
  const out = differences(await measure(staticPage, PARTS, undefined, V), await measure(nextPage, PARTS, undefined, V), label);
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

test.describe("homepage Vision and Mission words and lines, and Core Values, match the approved static site", () => {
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

  test("no accessibility violations; nothing clipped (Core Values as on the static site); no overflow", async ({ page, browser }) => {
    await openNext(page, "home");
    for (const sel of [B, V]) {
      const result = await new AxeBuilder({ page }).include(sel).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
      expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    }
    // Nothing is cut off: no element hides content. (Tight-line-height titles let letters reach a little
    // outside their box, visibly, exactly as on the static site, so that is compared, not forbidden.)
    const scan = (p: Page, sel: string) =>
      p.locator(sel).evaluateAll((els) =>
        els.map((e) => {
          const cs = getComputedStyle(e);
          const over = e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
          return { tag: e.tagName, text: e.textContent, hidden: over && (cs.overflowX !== "visible" || cs.overflowY !== "visible"), over };
        }),
      );
    expect((await scan(page, `${B} *, ${V} *`)).filter((e) => e.hidden).map((e) => e.text)).toEqual([]);
    const mine = await scan(page, `${V} *`);
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "home");
    const theirs = await scan(staticPage, `${V} *`);
    await staticPage.close();
    expect(mine.map((e) => `${e.tag} ${e.over}`)).toEqual(theirs.map((e) => `${e.tag} ${e.over}`));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});

/*
 * UI Update 10: Red Accent Split Cards. Vision: solid brand red, white icon, title and text. Mission:
 * soft off-white, red icon, dark title, dark-grey text. 16px corners, the owner's icons at one size
 * above each title, equal cards side by side above 900px and stacked below, inside the site container.
 * No gradients, shadows, illustrations, animations or added content.
 */
const RED = "rgb(215, 25, 32)"; // --color-red, the brand red of the footer and banners
const WHITE = "rgb(255, 255, 255)";
const OWNER_ICONS = { vision: "M21.544 11.045C21.848 11.4713 22 11.6845 22 12", mission: "M17 12C17 14.7614 14.7614 17 12 17" };
const EXPECTED = {
  vision: { background: RED, icon: WHITE, title: WHITE, text: WHITE },
  mission: { background: "rgb(244, 244, 242)", icon: RED, title: "rgb(29, 35, 42)", text: "rgb(74, 81, 90)" },
};

test.describe("UI Update 10: Vision and Mission red accent cards", () => {
  test("colours, corners, icons and nothing extra", async ({ page }) => {
    await openNext(page, "home");
    for (const [i, c] of HOME_BELIEF.cards.entries()) {
      const look = await page.locator(card(i + 1)).evaluate((el) => {
        const cs = getComputedStyle(el);
        const svg = el.firstElementChild as SVGElement;
        const r = svg.getBoundingClientRect();
        const title = el.querySelector("h2")!;
        return {
          children: [...el.children].map((e) => e.tagName.toLowerCase()),
          background: cs.backgroundColor,
          backgroundImage: cs.backgroundImage,
          radius: cs.borderRadius,
          shadow: cs.boxShadow,
          animation: cs.animationName,
          icon: getComputedStyle(svg).color,
          iconStroke: getComputedStyle(svg).stroke,
          iconHidden: svg.getAttribute("aria-hidden"),
          iconSize: [Math.round(r.width), Math.round(r.height)],
          iconLeftOfTitle: Math.round(r.left - title.getBoundingClientRect().left),
          iconGap: Math.round(title.getBoundingClientRect().top - r.bottom),
          firstPath: svg.querySelector("path")!.getAttribute("d"),
          title: getComputedStyle(title).color,
          titleFont: getComputedStyle(title).fontFamily,
          text: getComputedStyle(el.querySelector("p")!).color,
        };
      });
      const want = EXPECTED[c.key];
      expect(look.children, c.key).toEqual(["svg", "h2", "p"]);
      expect(look, c.key).toMatchObject({
        background: want.background,
        backgroundImage: "none",
        radius: "16px",
        shadow: "none",
        animation: "none",
        icon: want.icon,
        iconStroke: want.icon,
        iconHidden: "true",
        iconSize: [48, 48],
        iconLeftOfTitle: 0,
        iconGap: 24,
        title: want.title,
        text: want.text,
      });
      expect(look.firstPath!.startsWith(OWNER_ICONS[c.key]), c.key).toBe(true);
      expect(look.titleFont.startsWith('"Inter Display"'), c.key).toBe(true);
    }
  });

  test("equal cards side by side above 900px, stacked below, inside the site container", async ({ page }) => {
    await openNext(page, "home");
    const boxes = await page.locator(`${B} article`).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
    const grid = await page.locator(`${B} > div`).evaluate((e) => {
      const r = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      return { left: r.left + parseFloat(cs.paddingLeft), right: r.right - parseFloat(cs.paddingRight) };
    });
    const valuesWrap = await page.locator(`${V} > div`).evaluate((e) => {
      const r = e.getBoundingClientRect();
      const cs = getComputedStyle(e);
      return { left: r.left + parseFloat(cs.paddingLeft), right: r.right - parseFloat(cs.paddingRight) };
    });
    const [a, b] = [boxes[0]!, boxes[1]!];
    // The same container as the rest of the homepage.
    expect(Math.round(grid.left)).toBe(Math.round(valuesWrap.left));
    expect(Math.round(grid.right)).toBe(Math.round(valuesWrap.right));
    expect(Math.round(a.left)).toBe(Math.round(grid.left));
    expect(Math.round(a.width)).toBe(Math.round(b.width));
    if (page.viewportSize()!.width > 900) {
      expect(Math.round(a.top)).toBe(Math.round(b.top));
      expect(Math.round(a.height)).toBe(Math.round(b.height));
      expect(Math.round(b.right)).toBe(Math.round(grid.right));
    } else {
      expect(Math.round(a.left)).toBe(Math.round(b.left));
      expect(b.top).toBeGreaterThan(a.bottom);
      expect(Math.round(a.right)).toBe(Math.round(grid.right));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test("text contrast on both cards meets WCAG AA", async ({ page }) => {
    await openNext(page, "home");
    const result = await new AxeBuilder({ page }).include(B).withRules(["color-contrast"]).analyze();
    expect(result.violations.map((v) => v.nodes.map((n) => n.target.join(" ")))).toEqual([]);
    expect(result.passes.flatMap((p) => p.nodes).length).toBeGreaterThanOrEqual(4);
  });
});

