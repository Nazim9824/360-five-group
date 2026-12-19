import { expect, test, type Page } from "@playwright/test";
import { createHash } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { TEAM_HERO, TEAM_LEADERSHIP, TEAM_LEADERSHIP_BANNERS, TEAM_PARTNERS } from "../../src/data/team-page";
import { watchPage } from "./helpers";
import { differences, measure, openNext, openStatic, type Part } from "./static-compare";

/*
 * The complete Our Team page (Phase 08), compared with the approved static page
 * (<template id="page-team">): the approved leadership banner redesign has its own assertions;
 * the Associate Partners & Regional Network text is still compared to the static reference.
 * Both sites use the same element structure, so one selector finds the element on each.
 * Compared: computed styles, each element's position and size, the text and its lines.
 */
const M = 'main[data-page="team"]';
const sec = (n: number) => `${M} > section:nth-of-type(${n})`;
const [HERO, LEAD, PARTNERS] = [sec(1), sec(2), sec(3)];
const PARTS: Part[] = [
  { name: "main", sel: M },
  // The header (title, accent line, paragraphs) was redesigned in UI Update 02 and is no longer
  // compared with the static site: see approved-changes.ts (REDESIGNED) and team-banner.spec.ts.
  // The approved leadership banners have their own geometry and content checks below.
  { name: "partners section", sel: PARTNERS },
  { name: "partners wrap", sel: `${PARTNERS} > div` },
  { name: "partners title", sel: `${PARTNERS} h2` },
  ...TEAM_PARTNERS.intro.map((_, k) => ({ name: `partners paragraph ${k + 1}`, sel: `${PARTNERS} > div > p:nth-of-type(${k + 1})` })),
  // UI Update 13 redesigned the partner list as a portrait grid (REDESIGNED.teamPartners, tested in
  // team-partners.spec.ts); the closing paragraph below it is measured from its own top (CLOSING).
];
const CLOSING_SEL = `${PARTNERS} > div > p:nth-of-type(${TEAM_PARTNERS.intro.length + 1})`;
const CLOSING: Part[] = [{ name: "partners closing paragraph", sel: CLOSING_SEL }];
const TEXTS = [...PARTS, ...CLOSING].filter((p) => !p.pseudo && /title|text|paragraph|name|partner \d+$/.test(p.name));

/* The same documented exception as the Services page: the static script's switched-off reveal
   animation leaves transition-property "none" on .section elements (durations are 0s on both). */
const revealTrace = (m: string) => / section · transition-property: static "none" vs migrated "all"$/.test(m);

const lines = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
  });

async function compare(staticPage: Page, nextPage: Page, label: string) {
  // The connected leadership banners change the height above the partners section.
  const out = differences(await measure(staticPage, PARTS, undefined, PARTNERS), await measure(nextPage, PARTS, undefined, PARTNERS), label)
    .filter((m) => !revealTrace(m))
    .filter((m) => !/ · main · (height|box y|box height): /.test(m))
    // The partners section and its container are taller with the portrait grid (UI Update 13).
    .filter((m) => !/ · partners (section|wrap) · (height|box height): /.test(m));
  out.push(...differences(await measure(staticPage, CLOSING, undefined, CLOSING_SEL), await measure(nextPage, CLOSING, undefined, CLOSING_SEL), label));
  for (const { name, sel } of TEXTS) {
    const [la, lb] = [await lines(staticPage, sel), await lines(nextPage, sel)];
    if (la !== lb) out.push(`${label} · ${name}: ${la} lines on the static site vs ${lb} migrated`);
    const [ta, tb] = [await staticPage.locator(sel).textContent(), await nextPage.locator(sel).textContent()];
    if (ta !== tb) out.push(`${label} · ${name} text: static "${ta}" vs migrated "${tb}"`);
  }
  // The page below the partner grid (closing paragraph and footer), measured from the closing paragraph.
  const height = (p: Page) => p.evaluate((sel) => document.documentElement.scrollHeight - (document.querySelector(sel)!.getBoundingClientRect().top + window.scrollY), CLOSING_SEL);
  const [ha, hb] = [await height(staticPage), await height(nextPage)];
  // Within 1px: sections above end at a fraction of a pixel, the page height is whole pixels.
  if (Math.abs(ha - hb) > 1) out.push(`${label} · page height below the partner grid: static ${ha} vs migrated ${hb}`);
  return out;
}

async function checkLeadership(page: Page) {
  const cards = page.locator("[data-leadership-banner]");
  await expect(cards).toHaveCount(2);
  const boxes = await cards.evaluateAll((els) => els.map((el) => {
    const b = el.getBoundingClientRect();
    const copy = el.firstElementChild!.getBoundingClientRect();
    return { x: b.x, right: b.right, top: b.top, bottom: b.bottom,
      viewport: document.documentElement.clientWidth, background: getComputedStyle(el).backgroundImage,
      size: getComputedStyle(el).backgroundSize,
      contained: copy.left >= b.left && copy.right <= b.right && copy.top >= b.top && copy.bottom <= b.bottom };
  }));
  for (const [i, box] of boxes.entries()) {
    expect(Math.abs(box.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.right - box.viewport)).toBeLessThanOrEqual(1);
    expect(box.contained).toBe(true);
    expect(box.size).toBe("cover");
    expect(box.background).toContain(i === 0 ? "leadership-michele.webp" : "leadership-babulal.webp");
  }
  expect(Math.abs(boxes[0]!.bottom - boxes[1]!.top)).toBeLessThanOrEqual(1);
}

test.describe("Our Team page matches the approved static Our Team page", () => {
  test("computed styles, positions, sizes, text and lines of every part", async ({ page, browser, request }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "team");
    await openNext(page, "team");
    await expect(page.locator(`${M} > section`)).toHaveCount(3);
    await expect(page.locator(`${M} > :not(section)`)).toHaveCount(0); // no placeholder left
    await checkLeadership(page);
    for (const [name, sha] of [
      ["leadership-michele.webp", "dfab20ab16fc3939f6f01239cb759997c44f51014bfd08697db5fe667f4fb4ce"],
      ["leadership-babulal.webp", "796694c75e32f33d73d1b3df2fcf3308310206e3e483a6956f71a512f73fc685"],
    ] as const) {
      const image = await request.get("/assets/team/" + name);
      expect(image.ok()).toBe(true);
      expect(createHash("sha256").update(await image.body()).digest("hex")).toBe(sha);
    }
    const mismatches = await compare(staticPage, page, `${page.viewportSize()!.width}px`);
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  test("just below, at and above every breakpoint, 320–1920px", async ({ page, browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the widths are set by this test; once is enough");
    test.setTimeout(300_000);
    const staticPage = await browser.newPage();
    await openStatic(staticPage, "team");
    await openNext(page, "team");
    const mismatches: string[] = [];
    // Biographies stack and portraits shrink at 760; gutters change at 1080, 430, 370 (static partner cards changed at 900 and 480).
    const widths = [1920, 1440, 1081, 1080, 1079, 1024, 901, 900, 899, 768, 761, 760, 759, 481, 480, 479, 431, 430, 429, 390, 371, 370, 369, 360, 320];
    for (const width of widths) {
      await staticPage.setViewportSize({ width, height: 900 });
      await page.setViewportSize({ width, height: 900 });
      await checkLeadership(page);
      mismatches.push(...(await compare(staticPage, page, `${width}px`)));
    }
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });
});

test.describe("Our Team page: content and accessibility", () => {
  test("approved text in the approved elements and order; one page title; no errors (hydration)", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/team/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(TEAM_HERO.title.text);
    const exact = async (sel: string, list: readonly { source: number; text: string }[]) => {
      const els = page.locator(sel);
      await expect(els).toHaveCount(list.length);
      for (const [k, p] of list.entries()) {
        expect(await els.nth(k).textContent()).toBe(p.text); // exact, including spaces at the end
        await expect(els.nth(k)).toHaveAttribute("data-source", String(p.source));
      }
    };
    await exact(`${HERO} p`, TEAM_HERO.paragraphs);
    await exact(`${LEAD} h2`, [TEAM_LEADERSHIP.title]);
    await exact(`${LEAD} h3`, TEAM_LEADERSHIP_BANNERS.map((m) => m.name));
    await exact(`${LEAD} h3 + p`, TEAM_LEADERSHIP_BANNERS.map((m) => m.role));
    await exact(`${PARTNERS} h2`, [TEAM_PARTNERS.title]);
    await exact(`${PARTNERS} > div > p`, [...TEAM_PARTNERS.intro, TEAM_PARTNERS.closing]);
    // UI Update 13: each partner card keeps the approved text whole (for screen readers), with its source.
    await exact(`${PARTNERS} ol > li > span:first-child`, TEAM_PARTNERS.partners);
    expect(problems).toEqual([]);
  });

  test("no accessibility violations; nothing clipped (as on the static site); no overflow", async ({ page, browser }) => {
    await openNext(page, "team");
    const result = await new AxeBuilder({ page }).include(M).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    // The redesigned header (UI Update 02) is checked in team-banner.spec.ts; the rest is compared.
    // The partner portrait grid (UI Update 13) has its own checks in team-partners.spec.ts (its
    // screen-reader text is clipped on purpose); the static numbered list is left out to match.
    const scan = (p: Page, sel = `${PARTNERS} *:not([data-partner-grid], [data-partner-grid] *, ol.details, ol.details *)`) =>
      p.locator(sel).evaluateAll((els) =>
        els.map((e) => {
          const cs = getComputedStyle(e);
          const over = e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
          return { tag: e.tagName, text: e.textContent?.slice(0, 40), hidden: over && (cs.overflowX !== "visible" || cs.overflowY !== "visible"), over };
        }),
      );
    expect((await scan(page, `${M} *:not([data-partner-grid] *)`)).filter((e) => e.hidden && e.text).map((e) => e.text)).toEqual([]);
    const mine = await scan(page);
    expect(mine.filter((e) => e.hidden && e.text).map((e) => e.text)).toEqual([]); // no text cut off (the portraits clip only their circles)
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "team");
    const theirs = await scan(staticPage);
    await staticPage.close();
    expect(mine.map((e) => `${e.tag} ${e.over} ${e.hidden}`)).toEqual(theirs.map((e) => `${e.tag} ${e.over} ${e.hidden}`));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test("the page content has no links or buttons, as on the static page; the header marks Our Team", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "team");
    await openNext(page, "team");
    const focusable = (p: Page) => p.locator(`${M} a[href], ${M} button, ${M} [tabindex]:not([tabindex="-1"])`).count();
    expect(await focusable(staticPage)).toBe(0);
    // UI Update 13: on desktop with a mouse (1024px and wider here) the eleven partner cards take
    // keyboard focus so their details can be shown without hovering; nothing else does.
    const desktop = page.viewportSize()!.width >= 1024;
    expect(await focusable(page)).toBe(desktop ? TEAM_PARTNERS.partners.length : 0);
    expect(await page.locator(`${M} a[href], ${M} button`).count()).toBe(0);
    await staticPage.close();
    await expect(page.locator('nav[aria-label="Main navigation"] a[href="/team/"]')).toHaveAttribute("aria-current", "page");
  });
});
