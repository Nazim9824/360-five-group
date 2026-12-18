import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { SERVICES } from "../../src/data/services";
import { SERVICE_DETAILS, SERVICES_CLOSE, SERVICES_HERO } from "../../src/data/services-page";
import { applyApprovedChanges } from "./approved-changes";
import { watchPage } from "./helpers";
import { differences, measure, openNext, openStatic, STATIC_URL, type Part } from "./static-compare";

/*
 * The complete Services page (Phase 07), compared with the approved static Services page
 * (<template id="page-services">): the banner header, the seven services and the closing call to
 * action. Both sites use the same element structure, so one selector finds the element on each
 * (sections are counted by position: the static ids are svc-<key>, the migrated ids <key>).
 * Compared: computed styles, each element's position and size, the text and its lines.
 */
const M = 'main[data-page="services"]';
const sec = (n: number) => `${M} > section:nth-of-type(${n})`;
const HERO = sec(1);
const CLOSE = sec(3);
const card = (key: string) => `[data-service-card]#${key}`;
const PARTS: Part[] = [
  { name: "main", sel: M },
  { name: "hero", sel: HERO },
  { name: "hero wrap", sel: `${HERO} > div` },
  { name: "hero title", sel: `${HERO} h1` },
  { name: "hero text", sel: `${HERO} p` },
  // UI Update 18 redesigned the seven service sections as alternating text-and-picture panels
  // (REDESIGNED.servicesDetails, tested in services-details.spec.ts); their text, Word paragraph
  // numbers and addresses are still checked below.
  // UI Update 17 redesigned the closing call to action as a dark banner (REDESIGNED.servicesClose,
  // tested in services-cta.spec.ts); everything above it is still compared.
];
const TEXTS = PARTS.filter((p) => !p.pseudo && /title|text|paragraph|item \d+$|button$/.test(p.name));

const lines = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
  });

/*
 * One documented exception, sections only: the static script gives every inner-page section a
 * "reveal" class for a scroll animation that the approved styles switch off on these pages
 * (main:not([data-page="home"]) .reveal { transform:none !important; transition:none !important }).
 * The animation never runs, so it is not migrated; its only trace is transition-property "none"
 * instead of the browser default "all". Durations (compared) are 0s on both, so nothing moves.
 */
const revealTrace = (m: string) => / section · transition-property: static "none" vs migrated "all"$/.test(m);

async function compare(staticPage: Page, nextPage: Page, label: string) {
  const out = differences(await measure(staticPage, PARTS), await measure(nextPage, PARTS), label)
    .filter((m) => !revealTrace(m))
    // main holds the redesigned service sections (UI Update 18) and closing banner (UI Update 17).
    .filter((m) => !/ · main · (height|box height): /.test(m));
  for (const { name, sel } of TEXTS) {
    const [la, lb] = [await lines(staticPage, sel), await lines(nextPage, sel)];
    if (la !== lb) out.push(`${label} · ${name}: ${la} lines on the static site vs ${lb} migrated`);
    const [ta, tb] = [await staticPage.locator(sel).innerText(), await nextPage.locator(sel).innerText()];
    if (ta !== tb) out.push(`${label} · ${name} text: static "${ta}" vs migrated "${tb}"`);
  }
  // The page height is compared down to the first service (UI Updates 17 and 18 changed the rest).
  const height = (p: Page) => p.locator(sec(2)).evaluate((e) => Math.round(e.getBoundingClientRect().top + window.scrollY));
  const [ha, hb] = [await height(staticPage), await height(nextPage)];
  if (ha !== hb) out.push(`${label} · page height above the services: static ${ha} vs migrated ${hb}`);
  return out;
}

test.describe("Services page matches the approved static Services page", () => {
  test("computed styles, positions, sizes, text and lines of every part", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "services");
    await openNext(page, "services");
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
    await openStatic(staticPage, "services");
    await openNext(page, "services");
    const mismatches: string[] = [];
    // Columns stack and the banner shade evens out at 900; text gets smaller at 760; gutters change at 1080, 430, 370.
    const widths = [1920, 1440, 1081, 1080, 1079, 1024, 901, 900, 899, 768, 761, 760, 759, 431, 430, 429, 390, 371, 370, 369, 360, 320];
    for (const width of widths) {
      await staticPage.setViewportSize({ width, height: 900 });
      await page.setViewportSize({ width, height: 900 });
      mismatches.push(...(await compare(staticPage, page, `${width}px`)));
    }
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  // The Contact Us button's hover and focus states were compared with the static button here; since
  // UI Update 17 it is the brand-red button on the dark banner (deeper red on hover, white focus
  // ring), checked in services-cta.spec.ts.

  test("the same pictures, keyboard order and section addresses", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "services");
    await openNext(page, "services");
    const bg = (p: Page) => p.locator(HERO).evaluate((e) => getComputedStyle(e).backgroundImage.replace(/https?:\/\/[^/]+/g, ""));
    expect(await bg(page)).toBe(await bg(staticPage));
    expect(await bg(page)).toContain("/assets/banners/services-banner.webp");
    const order = (p: Page) =>
      p.locator(`${M} a[href]`).evaluateAll((els) => els.filter((e) => e.getClientRects().length).map((e) => `${e.tagName} ${(e as HTMLElement).innerText.trim()}`));
    expect(await order(page)).toEqual(await order(staticPage));
    // Section ids: the static page used svc-<key> internally; addresses were #<key>, now /services/#<key>.
    for (const [i, s] of SERVICES.entries()) {
      expect(await staticPage.locator(sec(i + 2)).getAttribute("id")).toBe(`svc-${s.key}`);
      expect(await page.locator(card(s.key)).getAttribute("id")).toBe(s.key);
    }
    await staticPage.close();
  });
});

test.describe("Services page: content, links and navigation", () => {
  test("approved text in the approved elements; one page title; no errors (hydration)", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/services/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(SERVICES_HERO.title.text);
    await expect(page.locator(`${HERO} p`)).toHaveText(SERVICES_HERO.lede.text);
    for (const [i, s] of SERVICES.entries()) {
      const S = page.locator(card(s.key));
      const d = SERVICE_DETAILS[i]!;
      await expect(S.locator("h3")).toHaveText(s.name); // UI Update 19: the name, without its number
      await expect(S.locator("h3")).toHaveAttribute("data-source", String(s.source));
      const ps = S.locator("h3 ~ p"); // the paragraphs below the heading (UI Update 18 layout)
      await expect(ps).toHaveText([...d.paragraphs, ...(d.after ? [d.after] : [])].map((p) => p.text.trim()));
      for (const [k, p] of [...d.paragraphs, ...(d.after ? [d.after] : [])].entries()) {
        expect(await ps.nth(k).textContent()).toBe(p.text); // exact, including spaces
        await expect(ps.nth(k)).toHaveAttribute("data-source", String(p.source));
      }
      await expect(S.locator("li")).toHaveText(d.list.map((l) => l.text));
    }
    await expect(page.locator(`${CLOSE} p`)).toHaveText(SERVICES_CLOSE.lead.text);
    expect(problems).toEqual([]);
  });

  test("direct service addresses open at their section, placed below the header as on the static page", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await staticPage.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
    await applyApprovedChanges(staticPage); // e.g. the taller desktop header (UI Update 05)
    const settle = async (p: Page) => {
      let last = -1;
      for (let i = 0; i < 60; i++) {
        const y = await p.evaluate(() => Math.round(window.scrollY));
        if (y === last && i > 3) return y;
        last = y;
        await p.waitForTimeout(100);
      }
      return last;
    };
    const mismatches: string[] = [];
    for (const s of SERVICES) {
      await staticPage.goto(`${STATIC_URL}/#${s.key}`);
      await staticPage.evaluate(() => document.fonts.ready);
      const fresh = await page.context().newPage();
      await fresh.goto(`/services/#${s.key}`);
      await fresh.evaluate(() => document.fonts.ready);
      await settle(staticPage);
      await settle(fresh);
      // Where the section's top lands in the window (UI Update 18 changed the sections' heights, so
      // the scroll distance differs from the static page; the landing place below the header does not).
      const top = (p: Page, sel: string) => p.locator(sel).evaluate((e) => Math.round(e.getBoundingClientRect().top));
      const [a, b] = [await top(staticPage, `#svc-${s.key}`), await top(fresh, `#${s.key}`)];
      if (Math.abs(a - b) > 1) mismatches.push(`${s.key}: the section starts ${a}px from the top of the window on the static site, ${b}px migrated`);
      await expect(fresh.locator(`#${s.key} h3`)).toBeInViewport();
      await expect(fresh.locator(card(s.key))).toHaveAttribute("data-active", "true");
      await fresh.close();
    }
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  test("every homepage service card opens its own section on the Services page", async ({ page }) => {
    for (const s of SERVICES) {
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      await page.locator(`#home-services a[href="/services/#${s.key}"]`).click();
      await page.waitForURL((u) => u.pathname === "/services/" && u.hash === `#${s.key}`);
      await expect(page.locator(`#${s.key} h3`)).toBeInViewport({ timeout: 10_000 });
      await expect(page.locator(card(s.key))).toHaveAttribute("data-active", "true");
    }
  });

  test("Services menu links: from another page and within the Services page", async ({ page }, info) => {
    test.skip(info.project.name.endsWith("390") || info.project.name.endsWith("360"), "phone menu: covered by shared-chrome.spec.ts; the menu cards are a desktop layout");
    const problems = watchPage(page);
    const nav = page.locator('nav[aria-label="Main navigation"]');
    await page.goto("/team/");
    await page.waitForLoadState("networkidle");
    await nav.locator("summary").click();
    await nav.locator('details a[href="/services/#gateway-to-india"]').click();
    await page.waitForURL((u) => u.pathname === "/services/" && u.hash === "#gateway-to-india");
    await expect(page.locator("#gateway-to-india h3")).toBeInViewport({ timeout: 10_000 });
    // Same page: from one service to another, and back up to the first.
    for (const key of ["management-consulting", "market-entry"]) {
      await nav.locator("summary").click();
      await nav.locator(`details a[href="/services/#${key}"]`).click();
      await page.waitForURL((u) => u.hash === `#${key}`);
      await expect
        .poll(() => page.locator(`#${key} h3`).evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; }), { timeout: 15_000 })
        .toBe(true);
    }
    expect(problems).toEqual([]);
  });

  test("Contact Us button opens the Contact page", async ({ page }) => {
    await page.goto("/services/");
    await page.waitForLoadState("networkidle");
    await page.locator(`${CLOSE} a`).click();
    await page.waitForURL((u) => u.pathname === "/contact/");
  });

  test("keyboard: every link in the content shows a visible focus ring", async ({ page }) => {
    await openNext(page, "services");
    await page.keyboard.press("Shift");
    const links = page.locator(`${M} a[href]`);
    expect(await links.count()).toBeGreaterThan(0);
    for (let i = 0; i < (await links.count()); i++) {
      await links.nth(i).focus();
      const ring = await links.nth(i).evaluate((e) => e.matches(":focus-visible") && getComputedStyle(e).outlineStyle !== "none");
      expect(ring).toBe(true);
    }
  });

  test("no accessibility violations; nothing clipped (as on the static site); no overflow", async ({ page, browser }) => {
    await openNext(page, "services");
    const result = await new AxeBuilder({ page }).include(M).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    const scan = (p: Page) =>
      p.locator(`${M} *:not([data-service-track])`).evaluateAll((els) =>
        els.map((e) => {
          const cs = getComputedStyle(e);
          const over = e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
          return { tag: e.tagName, text: e.textContent?.slice(0, 40), hidden: over && (cs.overflowX !== "visible" || cs.overflowY !== "visible"), over };
        }),
      );
    const mine = await scan(page);
    expect(mine.filter((e) => e.hidden).map((e) => e.text)).toEqual([]); // the whole page, closing banner included
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "services");
    // The static page holds one more element: the hidden accent line in the banner (display:none).
    const theirs = (await scan(staticPage)).filter((e, i, all) => !(e.tag === "DIV" && e.text === "" && all[i - 1]?.tag === "DIV"));
    await staticPage.close();
    // Element by element through the banner header, down to the first service: the service sections
    // (UI Update 18) and the closing banner (UI Update 17) are redesigned and checked in
    // services-details.spec.ts and services-cta.spec.ts.
    const above = (list: typeof mine) => list.slice(0, list.findIndex((e, i) => i > 0 && e.tag === "SECTION"));
    expect(above(mine).map((e) => `${e.tag} ${e.over}`)).toEqual(above(theirs).map((e) => `${e.tag} ${e.over}`));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
