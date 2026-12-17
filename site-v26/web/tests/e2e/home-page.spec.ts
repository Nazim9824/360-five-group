import { expect, test, type Page } from "@playwright/test";
import { ADDED_IMAGES } from "./approved-changes";
import { HOME_PRESENCE } from "../../src/content/home";
import { revealFooter, watchPage } from "./helpers";
import { differences, measure, openNext, openStatic, type Part } from "./static-compare";

/*
 * The complete homepage (Phase 06E): all six approved sections, compared as a whole with the approved
 * static homepage. Each section is compared in detail by its own spec (home-hero, home-about,
 * home-services, home-presence, home-belief-values); this one checks the page together: section order,
 * every section's position, size and background, the page height, all shown text, every picture,
 * the keyboard order, and moving between sections within the page.
 */
const SECTION_COUNT = 6;
const section = (n: number) => `main[data-page="home"] > section:nth-of-type(${n})`;
const PARTS: Part[] = [
  { name: "main", sel: 'main[data-page="home"]' },
  ...Array.from({ length: SECTION_COUNT }, (_, i) => ({ name: `section ${i + 1}`, sel: section(i + 1) })),
  { name: "footer", sel: "body footer" },
];
/** The page height below a redesigned section may differ by 1px: About Us now ends at a fraction of a pixel. */
const withinOnePx = (m: string) => {
  const v = m.match(/page height below Vision and Mission: static "(\d+)" vs migrated "(\d+)"/);
  return !v || Math.abs(Number(v[1]) - Number(v[2])) > 1;
};
const BOX = ["box x", "box y", "box width", "box height", "background-color", "background-image", "padding-top", "padding-bottom", "color"];

/*
 * UI Update 04 redesigned About Us (section 2): see approved-changes.ts (REDESIGNED.homeAbout) and
 * about-scroll.spec.ts. It is left out here, the Hero is measured from the top of the page, and
 * Services, Regional Presence and Vision and Mission from the top of the Services section.
 * UI Update 10 redesigned the Vision and Mission cards (REDESIGNED.homeBelief), which made that
 * section taller (each card gained a 48px icon and its 24px gap): its height is tested in
 * home-belief-values.spec.ts, so it is left out here, and Core Values, the footer and the page
 * height are measured from the top of Core Values. UI Update 21 gave it the owner's red pixel
 * background and staggered cards; its background and padding are tested there too.
 */
async function pageShape(page: Page) {
  const keepBox = (all: Awaited<ReturnType<typeof measure>>) =>
    Object.fromEntries(Object.entries(all).map(([k, row]) => [k, Object.fromEntries(Object.entries(row).filter(([p]) => BOX.includes(p) || p === "element"))]));
  const top = keepBox(await measure(page, PARTS.filter((p) => p.name === "main" || p.name === "section 1")));
  delete top.main!["box height"];
  const middle = keepBox(await measure(page, PARTS.filter((p) => ["section 3", "section 4"].includes(p.name)), undefined, section(3)));
  // UI Update 23 redesigned the Expansion Roadmap (REDESIGNED.homeRoadmap), which made Regional
  // Presence taller (tested in roadmap-names.spec.ts): its height is left out, and Vision and Mission
  // is measured from its own top.
  delete middle["section 4"]!["box height"];
  Object.assign(middle, keepBox(await measure(page, PARTS.filter((p) => p.name === "section 5"), undefined, section(5))));
  delete middle["section 5"]!["box height"];
  // UI Update 21: the Vision and Mission background is the owner's red pixel picture (checked in
  // home-belief-values.spec.ts); its place and width are still compared.
  for (const p of ["background-color", "background-image", "padding-top", "padding-bottom"]) delete middle["section 5"]![p];
  // UI Update 16: the footer is measured at its place in the page (where it ends up once uncovered);
  // its pinned position during the curtain reveal is checked in footer-reveal.spec.ts.
  const reveal = await page.evaluate(() => { const on = document.documentElement.hasAttribute("data-footer-reveal"); document.documentElement.removeAttribute("data-footer-reveal"); return on; });
  const end = keepBox(await measure(page, PARTS.filter((p) => ["section 6", "footer"].includes(p.name)), undefined, section(6)));
  if (reveal) await page.evaluate(() => document.documentElement.setAttribute("data-footer-reveal", ""));
  const keep = { ...top, ...middle, ...end };
  keep.document = {
    "page height below Vision and Mission": String(
      await page.evaluate((s) => Math.round(document.documentElement.scrollHeight - (document.querySelector(s)!.getBoundingClientRect().top + window.scrollY)), section(6)),
    ),
  };
  return keep;
}

/** Shown text of the page content, section by section. */
const sectionTexts = (page: Page) =>
  page.locator('main[data-page="home"] > section').evaluateAll((els) => els.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, " ").trim()));

/** Loads every picture on the page (some load only when scrolled to), then lists them. */
async function pictures(page: Page) {
  return page.evaluate(async () => {
    const imgs = [...document.querySelectorAll<HTMLImageElement>('main[data-page="home"] img')];
    for (const img of imgs) img.loading = "eager";
    await Promise.all(imgs.map((i) => i.decode().catch(() => undefined)));
    return imgs.map((i) => ({ file: new URL(i.currentSrc || i.src).pathname.replace(/^\//, ""), alt: i.alt, shown: i.naturalWidth > 0 }));
  });
}

/** Everything in the page content that Tab reaches, in order (tag and text). */
const tabOrder = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('main[data-page="home"] a[href], main[data-page="home"] button, main[data-page="home"] summary, main[data-page="home"] [tabindex]:not([tabindex="-1"])')]
      .filter((e) => e.getClientRects().length > 0)
      .map((e) => `${e.tagName} ${e.innerText.replace(/\s+/g, " ").trim()}`),
  );

test.describe("complete homepage matches the approved static homepage", () => {
  test("six sections in order; positions, sizes, backgrounds and page height", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "home");
    await openNext(page, "home");
    await expect(page.locator('main[data-page="home"] > section')).toHaveCount(SECTION_COUNT);
    await expect(staticPage.locator('main[data-page="home"] > section')).toHaveCount(SECTION_COUNT);
    await expect(page.locator('main[data-page="home"] > :not(section)')).toHaveCount(0); // no placeholders left
    const mismatches = differences(await pageShape(staticPage), await pageShape(page), `${page.viewportSize()!.width}px`).filter(withinOnePx);
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  test("page layout just below, at and above every breakpoint", async ({ page, browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the widths are set by this test; once is enough");
    test.setTimeout(180_000);
    const staticPage = await browser.newPage();
    await openStatic(staticPage, "home");
    await openNext(page, "home");
    const mismatches: string[] = [];
    const widths = [1920, 1440, 1081, 1080, 1079, 1024, 1023, 901, 900, 899, 768, 761, 760, 759, 431, 430, 429, 390, 371, 370, 369, 360, 320];
    for (const width of widths) {
      await staticPage.setViewportSize({ width, height: 900 });
      await page.setViewportSize({ width, height: 900 });
      mismatches.push(...differences(await pageShape(staticPage), await pageShape(page), `${width}px`).filter(withinOnePx));
    }
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  test("all shown text, every picture and the keyboard order are the same", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "home");
    await openNext(page, "home");
    // UI Update 23: the six roadmap country names are now shown below the roadmap paragraph, so in
    // Regional Presence (section 4) they come after it; every word is the same.
    const names = HOME_PRESENCE.roadmap.countries.join(" ");
    const expected = (await sectionTexts(staticPage)).map((t, i) =>
      i === 3 ? t.replace(` ${names}`, "").replace(HOME_PRESENCE.roadmap.text.text, `${HOME_PRESENCE.roadmap.text.text} ${names}`) : t,
    );
    expect((await sectionTexts(staticPage))[3]).toContain(names);
    expect(await sectionTexts(page)).toEqual(expected);
    const mine = await pictures(page);
    const theirs = await pictures(staticPage);
    const added = ADDED_IMAGES.home!;
    const isAdded = (p: { file: string; alt: string }) => added.some((a) => p.file.endsWith(a.file) && p.alt === a.alt);
    expect(mine.filter(isAdded)).toHaveLength(added.length); // the approved new picture is there once
    expect(mine.filter((p) => !isAdded(p)).map(({ file, alt }) => ({ file, alt }))).toEqual(theirs.map(({ file, alt }) => ({ file, alt })));
    expect(mine.every((p) => p.shown), JSON.stringify(mine)).toBe(true);
    expect(await tabOrder(page)).toEqual(await tabOrder(staticPage));
    await staticPage.close();
  });
});

test.describe("complete homepage behaves correctly", () => {
  test("no errors while the page starts and is scrolled to the end; no horizontal overflow", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 20));
      }
    });
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]); // includes React hydration errors, which are logged to the console
  });

  test("moving between sections within the page: footer link and old links", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const inView = (sel: string) =>
      expect
        .poll(() => page.evaluate((s) => { const r = document.querySelector(s)!.getBoundingClientRect(); return r.top < window.innerHeight && r.bottom > 0; }, sel), { timeout: 15_000 })
        .toBe(true);
    // The footer's About Us link, followed from the homepage itself.
    await revealFooter(page);
    await page.locator('footer a[href="/#about"]').click();
    await page.waitForURL((u) => u.pathname === "/" && u.hash === "#about");
    await inView("#about");
    // Old static-site links typed or followed while already on the homepage.
    for (const [old, target] of [["#presence", "#regional-stage"], ["#regional-presence", "#regional-stage"], ["#about", "#about"]] as const) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.evaluate((h) => { window.location.hash = h; }, old);
      await page.waitForURL((u) => u.pathname === "/" && u.hash === target);
      await inView(target);
    }
    expect(problems).toEqual([]);
  });

  test("keyboard: every link and button in the content shows a visible focus ring", async ({ page }) => {
    await openNext(page, "home");
    await page.waitForLoadState("networkidle");
    await page.keyboard.press("Shift");
    const targets = page.locator('main[data-page="home"] a[href], main[data-page="home"] button');
    const count = await targets.count();
    expect(count).toBeGreaterThan(10);
    const missing: string[] = [];
    for (let i = 0; i < count; i++) {
      const t = targets.nth(i);
      if (!(await t.isVisible())) continue;
      await t.focus();
      const ring = await t.evaluate((e) => {
        const cs = getComputedStyle(e);
        return e.matches(":focus-visible") && (cs.outlineStyle !== "none" && cs.outlineWidth !== "0px" || cs.boxShadow !== "none");
      });
      if (!ring) missing.push(await t.innerText());
    }
    expect(missing).toEqual([]);
  });
});
