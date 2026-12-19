import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import path from "node:path";
import { HOME_BELIEF, HOME_VALUES } from "../../src/data/home";
import { watchPage } from "./helpers";
import { differences, measure, openNext, openStatic, type Part } from "./static-compare";

/*
 * Homepage Our Vision / Our Mission and Our Core Values (Phase 06E), compared with the approved static
 * sections (<section class="hx-section hx-belief"> and <section class="hx-section hx-values">, the 5th
 * and 6th sections of the homepage). Both sites use the same element structure, so one selector finds
 * the element on each.
 *
 * UI Update 10, then UI Update 21, redesigned the Vision and Mission section (REDESIGNED.homeBelief):
 * since UI Update 21 white staggered cards on the owner's red pixel background, revealed with the
 * scroll on desktop; tested in the last group below. With the static site, their words are still
 * compared (their line breaks follow the new card widths), and Core Values is compared in full
 * (computed styles, positions measured from its own top, sizes and text lines).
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
    { name: `${v.title} title`, sel: `${value(i + 1)} > h3` },
    { name: `${v.title} text`, sel: `${value(i + 1)} > p` },
  ]),
];
const TEXTS = [...BELIEF_TEXTS, ...PARTS.filter((p) => p.name.endsWith(" title") || p.name.endsWith(" text"))];
const BELIEF_NAMES = new Set(BELIEF_TEXTS.map((p) => p.name));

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
    if (a !== b && !BELIEF_NAMES.has(name)) out.push(`${label} · ${name}: ${a} lines on the static site vs ${b} migrated`);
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
      await expect(page.locator(`${value(i + 1)} > svg`)).toHaveAttribute("aria-hidden", "true"); // decorative
    }
    expect(problems).toEqual([]);
  });

  test("the three Core Values icons use the supplied shapes and remain in their original slots", async ({ page }) => {
    await openNext(page, "home");
    const icons = page.locator(`${V} article > svg`);
    await expect(icons).toHaveCount(3);
    const details = await icons.evaluateAll((els) => els.map((el) => ({
      viewBox: el.getAttribute("viewBox"),
      hidden: el.getAttribute("aria-hidden"),
      rects: [...el.querySelectorAll("rect")].map((rect) => ({
        x: rect.getAttribute("x"), y: rect.getAttribute("y"), width: rect.getAttribute("width"),
        height: rect.getAttribute("height"), fill: rect.getAttribute("fill"),
      })),
    })));
    expect(details.map((item) => item.viewBox)).toEqual(["0 0 100 100", "0 0 100 100", "0 0 100 100"]);
    expect(details.map((item) => item.hidden)).toEqual(["true", "true", "true"]);
    expect(details.map((item) => item.rects.length)).toEqual([3, 4, 3]);
    expect(details[0]!.rects.map((item) => item.fill)).toEqual(["#D71920", "#EF5B62", "#FFF0F0"]);
    expect(details[1]!.rects.map((item) => item.fill)).toEqual(["url(#cv-professionalism-red)", "url(#cv-professionalism-pink)", "#FFB7BB", "url(#cv-professionalism-red)"]);
    expect(details[2]!.rects.map((item) => item.fill)).toEqual(["#D71920", "#EF5B62", "#FFB7BB"]);
    for (const [width, expected] of [[1440, 100], [760, 80], [390, 80]] as const) {
      await page.setViewportSize({ width, height: 900 });
      const sizes = await icons.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
      expect(sizes, `${width}px icon widths`).toEqual([expected, expected, expected]);
    }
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
 * UI Update 21: Vision and Mission on the owner's red pixel background (full width, static, cover),
 * two equal white cards with the owner's red icons, 16px corners, no border, shadow or gradient,
 * staggered (Vision upper left, Mission lower right) inside the site container from 1024px, stacked
 * below. Desktop with a mouse: Vision, then Mission, revealed with the scroll (opacity and a 32px
 * rise), reversed when scrolling up. Touch screens, smaller screens and reduced motion: always shown.
 */
const RED = "rgb(215, 25, 32)"; // --color-red
const WHITE = "rgb(255, 255, 255)";
const INK = "rgb(29, 35, 42)";
const BODY = "rgb(74, 81, 90)";
const OWNER_ICONS = { vision: "M21.544 11.045C21.848 11.4713 22 11.6845 22 12", mission: "M17 12C17 14.7614 14.7614 17 12 17" };
const desktop = (page: Page) => page.viewportSize()!.width >= 1024;

/** Scrolls so that the share `f` of the section has come into the window from below (1: all of it). */
async function entered(page: Page, f: number) {
  await page.evaluate(([sel, share]) => {
    const s = document.querySelector(sel)!;
    const top = s.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: top - innerHeight + share * Math.min(s.getBoundingClientRect().height, innerHeight), behavior: "instant" });
  }, [B, f] as const);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}
const shown = (page: Page) => page.locator(`${B} article`).evaluateAll((els) => els.map((e) => ({ opacity: +(+getComputedStyle(e).opacity).toFixed(2), transform: getComputedStyle(e).transform })));

test.describe("UI Update 21: Vision and Mission staggered cards on the red pixel background", () => {
  test("white cards, owner's red icons, 16px corners, nothing extra; full-width red pixel background", async ({ page }) => {
    await openNext(page, "home");
    await entered(page, 1);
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
          border: cs.borderTopWidth,
          shadow: cs.boxShadow,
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
      expect(look.children, c.key).toEqual(["svg", "h2", "p"]);
      expect(look, c.key).toMatchObject({ background: WHITE, backgroundImage: "none", radius: "16px", border: "0px", shadow: "none", icon: RED, iconStroke: RED, iconHidden: "true", iconSize: [48, 48], iconLeftOfTitle: 0, iconGap: 24, title: INK, text: BODY });
      expect(look.firstPath!.startsWith(OWNER_ICONS[c.key]), c.key).toBe(true);
      expect(look.titleFont.startsWith('"Inter Display"'), c.key).toBe(true);
    }
    const section = await page.locator(B).evaluate((s) => {
      const cs = getComputedStyle(s);
      const r = s.getBoundingClientRect();
      return { left: r.left, width: Math.round(r.width), window: document.documentElement.clientWidth, image: cs.backgroundImage.split("/").pop(), size: cs.backgroundSize, position: cs.backgroundPosition, repeat: cs.backgroundRepeat, attachment: cs.backgroundAttachment, radius: cs.borderRadius };
    });
    expect(section).toEqual({ left: 0, width: section.window, window: section.window, image: 'belief-pixels.webp")', size: "cover", position: "50% 50%", repeat: "no-repeat", attachment: "scroll", radius: "0px" });
    const served = await page.request.get("/assets/banners/belief-pixels.webp");
    expect(served.status()).toBe(200);
    expect(Buffer.from(await served.body()).equals(readFileSync(path.resolve(__dirname, "../../public/assets/banners/belief-pixels.webp")))).toBe(true);
  });

  test("staggered from 1024px (Vision upper left, Mission lower right, equal size), stacked below; inside the site container", async ({ page }) => {
    await openNext(page, "home");
    await entered(page, 1);
    const boxes = await page.locator(`${B} article`).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
    const inner = (sel: string) =>
      page.locator(sel).evaluate((e) => {
        const r = e.getBoundingClientRect();
        const cs = getComputedStyle(e);
        return { left: r.left + parseFloat(cs.paddingLeft), right: r.right - parseFloat(cs.paddingRight) };
      });
    const [grid, valuesWrap] = [await inner(`${B} > div`), await inner(`${V} > div`)];
    const [a, b] = [boxes[0]!, boxes[1]!];
    expect(Math.round(grid.left)).toBe(Math.round(valuesWrap.left));
    expect(Math.round(grid.right)).toBe(Math.round(valuesWrap.right));
    expect(Math.round(a.left)).toBe(Math.round(grid.left));
    expect(Math.round(a.width)).toBe(Math.round(b.width));
    if (desktop(page)) {
      expect(Math.round(b.right)).toBe(Math.round(grid.right));
      expect(Math.round(a.height)).toBe(Math.round(b.height));
      expect(b.left).toBeGreaterThan(a.right);
      expect(b.top - a.top).toBeGreaterThanOrEqual(80); // the stagger
      expect(b.top).toBeLessThan(a.bottom); // overlapping rows: one diagonal composition, not two rows
    } else {
      expect(Math.round(a.left)).toBe(Math.round(b.left));
      expect(b.top).toBeGreaterThan(a.bottom);
      expect(Math.round(a.right)).toBe(Math.round(grid.right));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test("desktop with a mouse: Vision, then Mission, tied to the scroll; reversed going up; no layout shift", async ({ page }) => {
    test.skip(!desktop(page), "the reveal runs on desktop with a mouse; smaller screens are checked below");
    const problems = watchPage(page);
    await openNext(page, "home");
    const before = await page.locator(`${B} article`).evaluateAll((els) => els.map((e) => [(e as HTMLElement).offsetLeft, (e as HTMLElement).offsetTop, (e as HTMLElement).offsetWidth, (e as HTMLElement).offsetHeight]));
    const sectionHeight = await page.locator(B).evaluate((e) => e.getBoundingClientRect().height);
    const stages: Array<[number, number, number]> = [];
    for (const f of [0, 0.4, 0.55, 0.8, 1]) {
      await entered(page, f);
      const s = await shown(page);
      stages.push([f, s[0]!.opacity, s[1]!.opacity]);
    }
    expect(stages[0]).toEqual([0, 0, 0]); // nothing before the section arrives
    expect(stages[1]![1]).toBeGreaterThan(0); // Vision is being revealed…
    expect(stages[1]![1]).toBeLessThan(1);
    expect(stages[1]![2]).toBe(0); // …while Mission waits
    expect(stages[2]!.slice(1)).toEqual([1, 0]); // Vision complete before Mission starts
    expect(stages[3]![1]).toBe(1);
    expect(stages[3]![2]).toBeGreaterThan(0);
    expect(stages[3]![2]).toBeLessThan(1);
    expect(stages[4]!.slice(1)).toEqual([1, 1]); // both shown, at rest
    expect(await page.locator(`${B} article`).evaluateAll((els) => els.map((e) => new DOMMatrix(getComputedStyle(e).transform === "none" ? undefined : getComputedStyle(e).transform).isIdentity))).toEqual([true, true]); // in place
    // Up again: Mission goes first, then Vision.
    await entered(page, 0.8);
    expect((await shown(page)).map((s) => s.opacity)).toEqual([1, expect.any(Number)]);
    await entered(page, 0.55);
    expect((await shown(page)).map((s) => s.opacity)).toEqual([1, 0]);
    await entered(page, 0.4);
    expect((await shown(page))[1]!.opacity).toBe(0);
    expect((await shown(page))[0]!.opacity).toBeLessThan(1);
    // Only opacity and a small rise: the cards keep their place and size, and the page its length.
    const after = await page.locator(`${B} article`).evaluateAll((els) => els.map((e) => [(e as HTMLElement).offsetLeft, (e as HTMLElement).offsetTop, (e as HTMLElement).offsetWidth, (e as HTMLElement).offsetHeight]));
    expect(after).toEqual(before);
    expect(await page.locator(B).evaluate((e) => e.getBoundingClientRect().height)).toBe(sectionHeight);
    const rise = await page.locator(card(2)).evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).m42);
    expect(rise).toBeGreaterThan(0);
    expect(rise).toBeLessThanOrEqual(32);
    expect(problems).toEqual([]);
  });

  test("smaller screens, touch screens and reduced motion: both cards always shown", async ({ browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the windows are set by this test");
    for (const options of [{ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, { viewport: { width: 768, height: 900 } }, { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" as const }]) {
      const context = await browser.newContext(options);
      const page = await context.newPage();
      await openNext(page, "home");
      for (const f of [0, 0.4, 0.8]) {
        await entered(page, f);
        expect((await shown(page)).map((s) => s.opacity), JSON.stringify(options)).toEqual([1, 1]);
      }
      await context.close();
    }
  });

  test("without JavaScript both cards are shown at rest", async ({ browser }, info) => {
    test.skip(info.project.name !== "chromium-390", "one run");
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator(`${B} article`)).toHaveCount(2);
    expect((await shown(page)).map((s) => s.opacity)).toEqual([1, 1]);
    await context.close();
  });

  test("text contrast on both cards meets WCAG AA", async ({ page }) => {
    // The contrast checker skips elements under a scroll-driven animation, so it reads the same
    // finished cards with motion turned off (where they are shown as they are at the end).
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openNext(page, "home");
    await entered(page, 1);
    const result = await new AxeBuilder({ page }).include(B).withRules(["color-contrast"]).analyze();
    expect(result.violations.map((v) => v.nodes.map((n) => n.target.join(" ")))).toEqual([]);
    expect(result.passes.flatMap((p) => p.nodes).length).toBeGreaterThanOrEqual(4);
  });
});
