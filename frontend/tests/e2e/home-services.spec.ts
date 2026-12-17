import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import path from "node:path";
import { HOME_SERVICES } from "../../src/data/home";
import { SERVICES } from "../../src/data/services";
import { watchPage } from "./helpers";
import { differences, measure, openNext, openStatic, type Part } from "./static-compare";

/*
 * Homepage Services overview (Phase 06C), compared with the approved static section
 * (<section class="hx-section hx-services" id="home-services">). Both sites use the same element
 * structure, so one selector finds the element on each. Compared for the section, title, grid and
 * every part of all seven cards (list item, link card, name row, name, arrow, illustration):
 * computed styles and each element's position and size on the page, plus the lines of each name.
 */
const S = "#home-services";
const card = (n: number) => `${S} ul > li:nth-child(${n})`;
const PARTS: Part[] = [
  { name: "section", sel: S },
  { name: "wrap", sel: `${S} > div` },
  { name: "title", sel: `${S} h2` },
  { name: "grid", sel: `${S} ul` },
  ...SERVICES.flatMap((s, i) => [
    { name: `${s.key} · item`, sel: card(i + 1) },
    { name: `${s.key} · card`, sel: `${card(i + 1)} > a` },
    { name: `${s.key} · name row`, sel: `${card(i + 1)} > a > span` },
    { name: `${s.key} · name`, sel: `${card(i + 1)} > a > span > span` },
    { name: `${s.key} · arrow`, sel: `${card(i + 1)} > a > span > svg` },
    { name: `${s.key} · illustration`, sel: `${card(i + 1)} > a > img` },
  ]),
];

const lines = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
  });

async function compare(staticPage: Page, nextPage: Page, label: string) {
  // Positions are measured from the section's own top: About Us above it was redesigned (UI Update 04).
  const out = differences(await measure(staticPage, PARTS, undefined, PARTS[0]!.sel), await measure(nextPage, PARTS, undefined, PARTS[0]!.sel), label);
  for (const [i, s] of SERVICES.entries()) {
    const sel = `${card(i + 1)} > a > span > span`;
    const a = await lines(staticPage, sel);
    const b = await lines(nextPage, sel);
    if (a !== b) out.push(`${label} · ${s.key} name: ${a} lines on the static site vs ${b} migrated`);
  }
  return out;
}

test.describe("homepage Services matches the approved static site", () => {
  test("computed styles, positions, sizes and line breaks of all seven cards", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "home");
    await openNext(page, "home");
    const mismatches = await compare(staticPage, page, `${page.viewportSize()!.width}px`);
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  test("just below, at and above each breakpoint", async ({ page, browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the widths are set by this test; once is enough");
    test.setTimeout(240_000);
    const staticPage = await browser.newPage();
    await openStatic(staticPage, "home");
    await openNext(page, "home");
    const mismatches: string[] = [];
    // Grid 4 → 2 columns at 1023, → 1 at 760; name rows 3 lines tall at 1024–1199, 0 below 760, 2 at ≤380;
    // page gutters change at 1080, 760, 430 and 370; 320 is the smallest phone.
    const widths = [1920, 1200, 1199, 1081, 1080, 1079, 1024, 1023, 761, 760, 759, 431, 430, 429, 381, 380, 379, 371, 370, 369, 320];
    for (const width of widths) {
      await staticPage.setViewportSize({ width, height: 900 });
      await page.setViewportSize({ width, height: 900 });
      mismatches.push(...(await compare(staticPage, page, `${width}px`)));
    }
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  for (const mode of ["hover", "keyboard focus"] as const) {
    test(`cards: ${mode} state`, async ({ page, browser }) => {
      const staticPage = await browser.newPage({ viewport: page.viewportSize() });
      await openStatic(staticPage, "home");
      await openNext(page, "home");
      const props =
        mode === "hover"
          ? ["color", "background-color", "box-shadow"]
          : ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow", "background-color"];
      const mismatches: string[] = [];
      for (const n of [1, 4, 7]) {
        const read = async (p: Page) => {
          const el = p.locator(`${card(n)} > a`);
          await el.scrollIntoViewIfNeeded();
          if (mode === "hover") await el.hover();
          else {
            await p.keyboard.press("Shift");
            await el.focus();
          }
          await p.waitForTimeout(250);
          return el.evaluate((node, list) => Object.fromEntries(list.map((k) => [k, getComputedStyle(node).getPropertyValue(k)])), props);
        };
        const a = await read(staticPage);
        const b = await read(page);
        for (const k of props) if (a[k] !== b[k]) mismatches.push(`card ${n} ${mode} · ${k}: static "${a[k]}" vs migrated "${b[k]}"`);
        await staticPage.mouse.move(0, 0);
        await page.mouse.move(0, 0);
      }
      await staticPage.close();
      expect(mismatches).toEqual([]);
    });
  }
});

test.describe("homepage Services: content, links, images and accessibility", () => {
  test("title and seven cards in the approved order, each opening its service", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/");
    const section = page.locator(S);
    await expect(section).toHaveAttribute("aria-labelledby", HOME_SERVICES.titleId);
    await expect(section.locator(`h2#${HOME_SERVICES.titleId}`)).toHaveText(HOME_SERVICES.title);
    const links = section.locator("ul > li > a");
    await expect(links).toHaveCount(7);
    for (const [i, s] of SERVICES.entries()) {
      await expect(links.nth(i)).toHaveText(s.name);
      await expect(links.nth(i)).toHaveAttribute("href", `/services/#${s.key}`);
      await expect(links.nth(i).locator("svg")).toHaveAttribute("aria-hidden", "true");
      await expect(links.nth(i).locator("img")).toHaveAttribute("alt", "");
    }
    // Section order: Hero, About Us, Services.
    expect(await page.locator("main > section").nth(2).getAttribute("id")).toBe(HOME_SERVICES.id);
    for (const [i, s] of SERVICES.entries()) {
      await page.goto("/");
      await links.nth(i).click();
      await page.waitForURL((u) => u.pathname === "/services/" && u.hash === `#${s.key}`);
      await expect(page.locator(`#${s.key}`)).toBeInViewport();
    }
    expect(problems).toEqual([]);
  });

  test("keyboard: Tab reaches the seven cards in order, with a visible focus ring", async ({ page }) => {
    await page.goto("/");
    await page.locator(`${S} h2`).scrollIntoViewIfNeeded();
    await page.locator(`${card(1)} > a`).focus();
    for (const [i, s] of SERVICES.entries()) {
      if (i > 0) await page.keyboard.press("Tab");
      const focused = page.locator(":focus");
      await expect(focused).toHaveAttribute("href", `/services/#${s.key}`);
      expect(await focused.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("solid");
    }
  });

  test("illustrations: the original files, fully loaded, never stretched", async ({ page }) => {
    await page.goto("/");
    for (const [i, s] of SERVICES.entries()) {
      const img = page.locator(`${card(i + 1)} img`);
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBe(800);
      const info = await img.evaluate((el: HTMLImageElement) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const contentW = r.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const contentH = r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        return { natural: [el.naturalWidth, el.naturalHeight], fit: cs.objectFit, ratio: contentW / contentH };
      });
      expect(info.natural).toEqual([800, 600]);
      expect(info.fit).toBe("contain");
      expect(info.ratio).toBeGreaterThan(0); // object-fit: contain keeps the 4:3 drawing undistorted in any box
      const served = await page.request.get(`/assets/services-3d/${s.key}.webp`);
      expect(served.status()).toBe(200);
      const original = readFileSync(path.resolve(__dirname, `../reference/static-site/assets/services-3d/${s.key}.webp`));
      expect(Buffer.from(await served.body()).equals(original)).toBe(true);
    }
  });

  test("no accessibility violations in the section, nothing clipped, nothing overflows sideways", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page })
      .include(S)
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    const clipped = await page.locator(`${S} ul > li > a`).evaluateAll((cards) =>
      cards.filter((c) => c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1).length,
    );
    expect(clipped).toBe(0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
