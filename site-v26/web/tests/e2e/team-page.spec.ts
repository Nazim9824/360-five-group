import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { TEAM_HERO, TEAM_LEADERSHIP, TEAM_PARTNERS } from "../../src/content/team-page";
import { watchPage } from "./helpers";
import { differences, measure, openNext, openStatic, type Part } from "./static-compare";

/*
 * The complete Our Team page (Phase 08), compared with the approved static page
 * (<template id="page-team">): the plain header, Core Leadership Team (two biographies with their
 * portrait placeholders) and Associate Partners & Regional Network (text and eleven numbered cards).
 * Both sites use the same element structure, so one selector finds the element on each.
 * Compared: computed styles, each element's position and size, the text and its lines.
 */
const M = 'main[data-page="team"]';
const sec = (n: number) => `${M} > section:nth-of-type(${n})`;
const [HERO, LEAD, PARTNERS] = [sec(1), sec(2), sec(3)];
const art = (n: number) => `${LEAD} article:nth-of-type(${n})`;
const PARTS: Part[] = [
  { name: "main", sel: M },
  // The header (title, accent line, paragraphs) was redesigned in UI Update 02 and is no longer
  // compared with the static site: see approved-changes.ts (REDESIGNED) and team-banner.spec.ts.
  { name: "leadership section", sel: LEAD },
  { name: "leadership wrap", sel: `${LEAD} > div` },
  { name: "leadership title", sel: `${LEAD} h2` },
  ...TEAM_LEADERSHIP.members.flatMap((m, i) => {
    const A = art(i + 1);
    const who = m.name.text;
    return [
      { name: `${who} article`, sel: A },
      { name: `${who} grid`, sel: `${A} > div` },
      { name: `${who} left column`, sel: `${A} > div > div:first-child` },
      { name: `${who} portrait`, sel: `${A} > div > div:first-child > div` },
      { name: `${who} portrait circle 1`, sel: `${A} > div > div:first-child > div`, pseudo: "::before" as const },
      { name: `${who} portrait circle 2`, sel: `${A} > div > div:first-child > div`, pseudo: "::after" as const },
      { name: `${who} name`, sel: `${A} h3` },
      { name: `${who} role text`, sel: `${A} h3 + p` },
      { name: `${who} biography column`, sel: `${A} > div > div:nth-child(2)` },
      ...m.bio.map((_, k) => ({ name: `${who} paragraph ${k + 1}`, sel: `${A} > div > div:nth-child(2) > p:nth-of-type(${k + 1})` })),
    ];
  }),
  { name: "partners section", sel: PARTNERS },
  { name: "partners wrap", sel: `${PARTNERS} > div` },
  { name: "partners title", sel: `${PARTNERS} h2` },
  ...TEAM_PARTNERS.intro.map((_, k) => ({ name: `partners paragraph ${k + 1}`, sel: `${PARTNERS} > div > p:nth-of-type(${k + 1})` })),
  { name: "partners list", sel: `${PARTNERS} ol` },
  ...TEAM_PARTNERS.partners.flatMap((_, k) => [
    { name: `partner ${k + 1}`, sel: `${PARTNERS} li:nth-child(${k + 1})` },
    { name: `partner ${k + 1} number`, sel: `${PARTNERS} li:nth-child(${k + 1})`, pseudo: "::before" as const },
  ]),
  { name: "partners closing paragraph", sel: `${PARTNERS} > div > p:nth-of-type(${TEAM_PARTNERS.intro.length + 1})` },
];
const TEXTS = PARTS.filter((p) => !p.pseudo && /title|text|paragraph|name|partner \d+$/.test(p.name));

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
  // Positions are measured from the top of the leadership section: the redesigned header above it
  // (UI Update 02) has its own height. For the same reason main's own height is not compared.
  const out = differences(await measure(staticPage, PARTS, undefined, LEAD), await measure(nextPage, PARTS, undefined, LEAD), label)
    .filter((m) => !revealTrace(m))
    .filter((m) => !/ · main · (height|box y|box height): /.test(m));
  for (const { name, sel } of TEXTS) {
    const [la, lb] = [await lines(staticPage, sel), await lines(nextPage, sel)];
    if (la !== lb) out.push(`${label} · ${name}: ${la} lines on the static site vs ${lb} migrated`);
    const [ta, tb] = [await staticPage.locator(sel).textContent(), await nextPage.locator(sel).textContent()];
    if (ta !== tb) out.push(`${label} · ${name} text: static "${ta}" vs migrated "${tb}"`);
  }
  const height = (p: Page) => p.evaluate((lead) => document.documentElement.scrollHeight - (document.querySelector(lead)!.getBoundingClientRect().top + window.scrollY), LEAD);
  const [ha, hb] = [await height(staticPage), await height(nextPage)];
  // Within 1px: the header above now ends at a fraction of a pixel, the page height is whole pixels.
  if (Math.abs(ha - hb) > 1) out.push(`${label} · page height below the header: static ${ha} vs migrated ${hb}`);
  return out;
}

test.describe("Our Team page matches the approved static Our Team page", () => {
  test("computed styles, positions, sizes, text and lines of every part", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "team");
    await openNext(page, "team");
    await expect(page.locator(`${M} > section`)).toHaveCount(3);
    await expect(page.locator(`${M} > :not(section)`)).toHaveCount(0); // no placeholder left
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
    // Partner cards 3 → 2 at 900 and → 1 at 480; biographies stack and portraits shrink at 760; gutters change at 1080, 430, 370.
    const widths = [1920, 1440, 1081, 1080, 1079, 1024, 901, 900, 899, 768, 761, 760, 759, 481, 480, 479, 431, 430, 429, 390, 371, 370, 369, 360, 320];
    for (const width of widths) {
      await staticPage.setViewportSize({ width, height: 900 });
      await page.setViewportSize({ width, height: 900 });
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
    await exact(`${LEAD} h3`, TEAM_LEADERSHIP.members.map((m) => m.name));
    await exact(`${LEAD} h3 + p`, TEAM_LEADERSHIP.members.map((m) => m.role));
    for (const [i, m] of TEAM_LEADERSHIP.members.entries()) await exact(`${art(i + 1)} > div > div:nth-child(2) > p`, m.bio);
    await expect(page.locator(`${LEAD} article > div > div:first-child > div[aria-hidden="true"]`)).toHaveCount(2); // decorative portrait placeholders
    await exact(`${PARTNERS} h2`, [TEAM_PARTNERS.title]);
    await exact(`${PARTNERS} > div > p`, [...TEAM_PARTNERS.intro, TEAM_PARTNERS.closing]);
    await exact(`${PARTNERS} ol > li`, TEAM_PARTNERS.partners);
    expect(problems).toEqual([]);
  });

  test("no accessibility violations; nothing clipped (as on the static site); no overflow", async ({ page, browser }) => {
    await openNext(page, "team");
    const result = await new AxeBuilder({ page }).include(M).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    // The redesigned header (UI Update 02) is checked in team-banner.spec.ts; the rest is compared.
    const scan = (p: Page, sel = `${M} > section:not(:first-child) *`) =>
      p.locator(sel).evaluateAll((els) =>
        els.map((e) => {
          const cs = getComputedStyle(e);
          const over = e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
          return { tag: e.tagName, text: e.textContent?.slice(0, 40), hidden: over && (cs.overflowX !== "visible" || cs.overflowY !== "visible"), over };
        }),
      );
    expect((await scan(page, `${M} *`)).filter((e) => e.hidden && e.text).map((e) => e.text)).toEqual([]);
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
    expect(await focusable(page)).toBe(await focusable(staticPage));
    expect(await focusable(page)).toBe(0);
    await staticPage.close();
    await expect(page.locator('nav[aria-label="Main navigation"] a[href="/team/"]')).toHaveAttribute("aria-current", "page");
  });
});
