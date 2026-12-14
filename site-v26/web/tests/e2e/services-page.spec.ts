import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { SERVICES } from "../../src/content/services";
import { SERVICE_DETAILS, SERVICES_CLOSE, SERVICES_HERO } from "../../src/content/services-page";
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
const CLOSE = sec(SERVICES.length + 2);
const PARTS: Part[] = [
  { name: "main", sel: M },
  { name: "hero", sel: HERO },
  { name: "hero wrap", sel: `${HERO} > div` },
  { name: "hero title", sel: `${HERO} h1` },
  { name: "hero text", sel: `${HERO} p` },
  ...SERVICES.flatMap((s, i) => {
    const S = sec(i + 2);
    const d = SERVICE_DETAILS[i]!;
    const n = d.paragraphs.length;
    return [
      { name: `${s.key} section`, sel: S },
      { name: `${s.key} grid`, sel: `${S} > div` },
      { name: `${s.key} title`, sel: `${S} h2` },
      { name: `${s.key} details`, sel: `${S} > div > div` },
      ...d.paragraphs.map((p, k) => ({ name: `${s.key} paragraph ${k + 1}`, sel: `${S} > div > div > p:nth-of-type(${k + 1})` })),
      { name: `${s.key} list`, sel: `${S} ul` },
      ...d.list.flatMap((_, k) => [
        { name: `${s.key} item ${k + 1}`, sel: `${S} li:nth-child(${k + 1})` },
        { name: `${s.key} item ${k + 1} number`, sel: `${S} li:nth-child(${k + 1})`, pseudo: "::before" as const },
      ]),
      ...(d.after ? [{ name: `${s.key} closing paragraph`, sel: `${S} > div > div > p:nth-of-type(${n + 1})` }] : []),
    ];
  }),
  { name: "close section", sel: CLOSE },
  { name: "close wrap", sel: `${CLOSE} > div` },
  { name: "close panel", sel: `${CLOSE} > div > div` },
  { name: "close text", sel: `${CLOSE} p` },
  { name: "close button", sel: `${CLOSE} a` },
  { name: "close button arrow", sel: `${CLOSE} a svg` },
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
  const out = differences(await measure(staticPage, PARTS), await measure(nextPage, PARTS), label).filter((m) => !revealTrace(m));
  for (const { name, sel } of TEXTS) {
    const [la, lb] = [await lines(staticPage, sel), await lines(nextPage, sel)];
    if (la !== lb) out.push(`${label} · ${name}: ${la} lines on the static site vs ${lb} migrated`);
    const [ta, tb] = [await staticPage.locator(sel).innerText(), await nextPage.locator(sel).innerText()];
    if (ta !== tb) out.push(`${label} · ${name} text: static "${ta}" vs migrated "${tb}"`);
  }
  const height = (p: Page) => p.evaluate(() => document.documentElement.scrollHeight);
  const [ha, hb] = [await height(staticPage), await height(nextPage)];
  if (ha !== hb) out.push(`${label} · page height: static ${ha} vs migrated ${hb}`);
  return out;
}

test.describe("Services page matches the approved static Services page", () => {
  test("computed styles, positions, sizes, text and lines of every part", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "services");
    await openNext(page, "services");
    await expect(page.locator(`${M} > section`)).toHaveCount(SERVICES.length + 2);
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

  for (const mode of ["hover", "keyboard focus"] as const) {
    test(`Contact Us button: ${mode} state`, async ({ page, browser }) => {
      const staticPage = await browser.newPage({ viewport: page.viewportSize() });
      await openStatic(staticPage, "services");
      await openNext(page, "services");
      const props = mode === "hover" ? ["background-color", "border-top-color", "color", "box-shadow", "transform"] : ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow"];
      const read = async (p: Page) => {
        const el = p.locator(`${CLOSE} a`);
        await el.scrollIntoViewIfNeeded();
        if (mode === "hover") await el.hover();
        else {
          await p.keyboard.press("Shift");
          await el.focus();
        }
        await p.waitForTimeout(250);
        return el.evaluate((n, list) => Object.fromEntries(list.map((k) => [k, getComputedStyle(n).getPropertyValue(k)])), props);
      };
      const [a, b] = [await read(staticPage), await read(page)];
      await staticPage.close();
      expect(b).toEqual(a);
    });
  }

  test("the same pictures, keyboard order and section addresses", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "services");
    await openNext(page, "services");
    const bg = (p: Page) => p.locator(HERO).evaluate((e) => getComputedStyle(e).backgroundImage.replace(/https?:\/\/[^/]+/g, ""));
    expect(await bg(page)).toBe(await bg(staticPage));
    expect(await bg(page)).toContain("/assets/banners/services-banner.webp");
    const order = (p: Page) =>
      p.locator(`${M} a[href], ${M} button`).evaluateAll((els) => els.filter((e) => e.getClientRects().length).map((e) => `${e.tagName} ${(e as HTMLElement).innerText.trim()}`));
    expect(await order(page)).toEqual(await order(staticPage));
    // Section ids: the static page used svc-<key> internally; addresses were #<key>, now /services/#<key>.
    for (const [i, s] of SERVICES.entries()) {
      expect(await staticPage.locator(sec(i + 2)).getAttribute("id")).toBe(`svc-${s.key}`);
      expect(await page.locator(sec(i + 2)).getAttribute("id")).toBe(s.key);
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
      const S = page.locator(sec(i + 2));
      const d = SERVICE_DETAILS[i]!;
      await expect(S.locator("h2")).toHaveText(s.heading);
      await expect(S.locator("h2")).toHaveAttribute("data-source", String(s.source));
      const ps = S.locator("> div > div > p");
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

  test("direct service addresses open at their section, where the static page puts it", async ({ page, browser }) => {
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
      const [a, b] = [await settle(staticPage), await settle(fresh)];
      if (Math.abs(a - b) > 1) mismatches.push(`${s.key}: static scrolls to ${a}px, migrated ${b}px`);
      await expect(fresh.locator(`#${s.key} h2`)).toBeInViewport();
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
      await expect(page.locator(`#${s.key} h2`)).toBeInViewport({ timeout: 10_000 });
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
    await expect(page.locator("#gateway-to-india h2")).toBeInViewport({ timeout: 10_000 });
    // Same page: from one service to another, and back up to the first.
    for (const key of ["management-consulting", "market-entry"]) {
      await nav.locator("summary").click();
      await nav.locator(`details a[href="/services/#${key}"]`).click();
      await page.waitForURL((u) => u.hash === `#${key}`);
      await expect
        .poll(() => page.locator(`#${key} h2`).evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= window.innerHeight; }), { timeout: 15_000 })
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
      p.locator(`${M} *`).evaluateAll((els) =>
        els.map((e) => {
          const cs = getComputedStyle(e);
          const over = e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
          return { tag: e.tagName, text: e.textContent?.slice(0, 40), hidden: over && (cs.overflowX !== "visible" || cs.overflowY !== "visible"), over };
        }),
      );
    const mine = await scan(page);
    expect(mine.filter((e) => e.hidden).map((e) => e.text)).toEqual([]);
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "services");
    // The static page holds one more element: the hidden accent line in the banner (display:none).
    const theirs = (await scan(staticPage)).filter((e, i, all) => !(e.tag === "DIV" && e.text === "" && all[i - 1]?.tag === "DIV"));
    await staticPage.close();
    expect(mine.map((e) => `${e.tag} ${e.over}`)).toEqual(theirs.map((e) => `${e.tag} ${e.over}`));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
