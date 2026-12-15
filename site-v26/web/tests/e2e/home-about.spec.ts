import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { HOME_ABOUT } from "../../src/content/home";
import { revealFooter, watchPage } from "./helpers";
import { differences, measure, openNext, openStatic, type Part } from "./static-compare";

/*
 * Homepage About Us (Phase 06B), compared with the approved static section
 * (<section class="hx-section hx-about" id="about">). Both sites use the same element structure,
 * so one selector finds the element on each. Compared: computed styles (type, colours, spacing,
 * grid columns, card padding, corners and colour) and each element's position and size on the page,
 * plus the number of text lines in every paragraph.
 */
const S = "#about";
const PARTS: Part[] = [
  { name: "section", sel: S },
  { name: "grid", sel: `${S} > div` },
  { name: "text column", sel: `${S} > div > div` },
  { name: "title", sel: `${S} h2` },
  { name: "paragraph 1", sel: `${S} > div > div > p:nth-of-type(1)` },
  { name: "paragraph 2", sel: `${S} > div > div > p:nth-of-type(2)` },
  { name: "promise card", sel: `${S} aside` },
  { name: "promise", sel: `${S} aside > p` },
];
const TEXTS = PARTS.filter((p) => ["title", "paragraph 1", "paragraph 2", "promise"].includes(p.name));

const lines = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
  });

async function compare(staticPage: Page, nextPage: Page, label: string) {
  const out = differences(await measure(staticPage, PARTS), await measure(nextPage, PARTS), label);
  for (const { name, sel } of TEXTS) {
    const a = await lines(staticPage, sel);
    const b = await lines(nextPage, sel);
    if (a !== b) out.push(`${label} · ${name}: ${a} lines on the static site vs ${b} migrated`);
  }
  return out;
}

// Historical (migration): UI Update 04 redesigned this section (approved-changes.ts, REDESIGNED.homeAbout),
// so the static comparison no longer applies. Kept for the record; the new design is tested in
// about-scroll.spec.ts.
test.describe.skip("homepage About Us matches the approved static site", () => {
  test("computed styles, positions, sizes and line breaks", async ({ page, browser }) => {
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
    // Page gutters change at 1080, 760, 430 and 370; the columns stack at 900; text gets smaller at 760.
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

test.describe("homepage About Us: content, links and accessibility", () => {
  test("approved text in the same elements; the promise statement below the layout (UI Update 04)", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/");
    const about = page.locator(S);
    await expect(about.locator("h2")).toHaveText(HOME_ABOUT.title);
    const paragraphs = about.locator("div > div > p");
    await expect(paragraphs).toHaveCount(HOME_ABOUT.paragraphs.length);
    for (const [i, p] of HOME_ABOUT.paragraphs.entries()) {
      await expect(paragraphs.nth(i)).toHaveText(p.text);
      await expect(paragraphs.nth(i)).toHaveAttribute("data-source", String(p.source));
    }
    const promise = about.locator(`p[data-source="${HOME_ABOUT.promise.source}"]`);
    await expect(promise).toHaveCount(1); // once, not duplicated
    await expect(promise).toHaveText(HOME_ABOUT.promise.text);
    await expect(about.locator("aside")).toHaveCount(0); // the side card is gone
    expect(await promise.evaluate((p) => p.compareDocumentPosition(document.querySelector("#about h2")!) & Node.DOCUMENT_POSITION_PRECEDING)).toBeTruthy();
    // Section order: Hero, then About Us.
    expect(await page.locator("main > section").nth(1).getAttribute("id")).toBe("about");
    expect(problems).toEqual([]);
  });

  test("UI Update 14: tighter space around the promise statement", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // the final layout, without the scroll animation
    await page.goto("/");
    const gaps = await page.evaluate((src) => {
      const about = document.querySelector<HTMLElement>("#about")!;
      const promise = about.querySelector(`p[data-source="${src}"]`)!;
      const footer = promise.parentElement!;
      return { above: parseFloat(getComputedStyle(footer).marginTop), below: parseFloat(getComputedStyle(about).paddingBottom), width: innerWidth };
    }, HOME_ABOUT.promise.source);
    // clamp(24px, 3vw, 40px) above and clamp(40px, 5vw, 72px) below (were 32–56px and 64–120px).
    expect(gaps.above).toBeCloseTo(Math.min(40, Math.max(24, gaps.width * 0.03)), 0);
    expect(gaps.below).toBeCloseTo(Math.min(72, Math.max(40, gaps.width * 0.05)), 0);
  });

  test("old and footer links to About Us land on this section", async ({ page }) => {
    await page.goto("/team/");
    await revealFooter(page); // UI Update 16: the footer is uncovered at the end of the page
    await page.locator('footer a[href="/#about"]').click();
    await page.waitForURL((u) => u.pathname === "/" && u.hash === "#about");
    await expect(page.locator(`${S} h2`)).toBeInViewport();
    await page.goto("/#about");
    await expect(page.locator(`${S} h2`)).toBeInViewport();
  });

  test("no accessibility violations in the section, and nothing overflows sideways", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page })
      .include(S)
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
