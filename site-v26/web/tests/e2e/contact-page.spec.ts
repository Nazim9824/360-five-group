import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { CONTACT_DETAILS, CONTACT_HERO } from "../../src/content/contact-page";
import { watchPage } from "./helpers";
import { differences, measure, openNext, openStatic, type Part } from "./static-compare";

/*
 * The complete Contact Us page (Phase 09), compared with the approved static page
 * (<template id="page-contact">): the banner header, then the company name, three office address
 * tiles, email, website link and Email button. The approved page has no contact form.
 * Both sites use the same element structure, so one selector finds the element on each.
 * Compared: computed styles, each element's position and size, the text and its lines.
 */
const M = 'main[data-page="contact"]';
const HERO = `${M} > section:nth-of-type(1)`;
const DETAILS = `${M} > section:nth-of-type(2)`;
const W = `${DETAILS} > div`;
const tile = (n: number) => `${W} > div > article:nth-child(${n})`;
const PARTS: Part[] = [
  { name: "main", sel: M },
  { name: "header", sel: HERO },
  { name: "header wrap", sel: `${HERO} > div` },
  { name: "header title", sel: `${HERO} h1` },
  { name: "header text", sel: `${HERO} p` },
  { name: "details section", sel: DETAILS },
  { name: "details wrap", sel: W },
  { name: "company title", sel: `${W} > h2` },
  { name: "address grid", sel: `${W} > div` },
  ...CONTACT_DETAILS.offices.flatMap((o, i) => [
    { name: `${o.title.text} tile`, sel: tile(i + 1) },
    { name: `${o.title.text} title`, sel: `${tile(i + 1)} > h3` },
    ...o.lines.map((_, k) => ({ name: `${o.title.text} line ${k + 1} text`, sel: `${tile(i + 1)} > p:nth-of-type(${k + 1})` })),
  ]),
  { name: "email text", sel: `${W} > p:nth-of-type(1)` },
  { name: "website text", sel: `${W} > p:nth-of-type(2)` },
  { name: "website link", sel: `${W} > p:nth-of-type(2) > a` },
  { name: "button paragraph", sel: `${W} > p:nth-of-type(3)` },
  { name: "Email button", sel: `${W} > p:nth-of-type(3) > a` },
  { name: "Email button arrow", sel: `${W} > p:nth-of-type(3) > a svg` },
];
const TEXTS = PARTS.filter((p) => /title|text|link|button$/.test(p.name));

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
  const out = differences(await measure(staticPage, PARTS), await measure(nextPage, PARTS), label).filter((m) => !revealTrace(m));
  for (const { name, sel } of TEXTS) {
    const [la, lb] = [await lines(staticPage, sel), await lines(nextPage, sel)];
    if (la !== lb) out.push(`${label} · ${name}: ${la} lines on the static site vs ${lb} migrated`);
    const [ta, tb] = [await staticPage.locator(sel).textContent(), await nextPage.locator(sel).textContent()];
    if (ta !== tb) out.push(`${label} · ${name} text: static "${ta}" vs migrated "${tb}"`);
  }
  const height = (p: Page) => p.evaluate(() => document.documentElement.scrollHeight);
  const [ha, hb] = [await height(staticPage), await height(nextPage)];
  if (ha !== hb) out.push(`${label} · page height: static ${ha} vs migrated ${hb}`);
  return out;
}

test.describe("Contact Us page matches the approved static Contact Us page", () => {
  test("computed styles, positions, sizes, text and lines of every part", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "contact");
    await openNext(page, "contact");
    await expect(page.locator(`${M} > section`)).toHaveCount(2);
    await expect(page.locator(`${M} > :not(section)`)).toHaveCount(0); // no placeholder left
    const mismatches = await compare(staticPage, page, `${page.viewportSize()!.width}px`);
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  test("just below, at and above every breakpoint, 320–1920px", async ({ page, browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the widths are set by this test; once is enough");
    test.setTimeout(300_000);
    const staticPage = await browser.newPage();
    await openStatic(staticPage, "contact");
    await openNext(page, "contact");
    const mismatches: string[] = [];
    // Tiles stack and the banner shade evens out at 900; tile heights free at 760; tile padding at 480; gutters at 1080, 430, 370.
    const widths = [1920, 1440, 1081, 1080, 1079, 1024, 901, 900, 899, 768, 761, 760, 759, 481, 480, 479, 431, 430, 429, 390, 371, 370, 369, 360, 320];
    for (const width of widths) {
      await staticPage.setViewportSize({ width, height: 900 });
      await page.setViewportSize({ width, height: 900 });
      mismatches.push(...(await compare(staticPage, page, `${width}px`)));
    }
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  for (const mode of ["hover", "keyboard focus"] as const) {
    test(`website link and Email button: ${mode} state`, async ({ page, browser }) => {
      const staticPage = await browser.newPage({ viewport: page.viewportSize() });
      await openStatic(staticPage, "contact");
      await openNext(page, "contact");
      const props = mode === "hover" ? ["background-color", "border-top-color", "color", "box-shadow", "transform", "text-decoration-line"] : ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow"];
      const read = async (p: Page, sel: string) => {
        const el = p.locator(sel);
        await el.scrollIntoViewIfNeeded();
        if (mode === "hover") await el.hover();
        else {
          await p.keyboard.press("Shift");
          await el.focus();
        }
        await p.waitForTimeout(250);
        return el.evaluate((n, list) => Object.fromEntries(list.map((k) => [k, getComputedStyle(n).getPropertyValue(k)])), props);
      };
      for (const sel of [`${W} > p:nth-of-type(2) > a`, `${W} > p:nth-of-type(3) > a`]) expect(await read(page, sel)).toEqual(await read(staticPage, sel));
      await staticPage.close();
    });
  }
});

test.describe("Contact Us page: content, links and accessibility", () => {
  test("approved text in the approved elements; links; banner image; no form; no errors (hydration)", async ({ page, browser }) => {
    const problems = watchPage(page);
    await page.goto("/contact/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(CONTACT_HERO.title.text);
    expect(await page.locator(`${HERO} p`).textContent()).toBe(CONTACT_HERO.paragraphs[0].text);
    await expect(page.locator(`${W} > h2`)).toHaveText(CONTACT_DETAILS.company.text);
    for (const [i, o] of CONTACT_DETAILS.offices.entries()) {
      await expect(page.locator(`${tile(i + 1)} > h3`)).toHaveText(o.title.text);
      const ps = page.locator(`${tile(i + 1)} > p`);
      await expect(ps).toHaveCount(o.lines.length);
      for (const [k, l] of o.lines.entries()) {
        expect(await ps.nth(k).textContent()).toBe(l.text); // exact, with line breaks and end spaces
        await expect(ps.nth(k)).toHaveAttribute("data-source", String(l.source));
      }
    }
    expect(await page.locator(`${W} > p:nth-of-type(1)`).textContent()).toBe(CONTACT_DETAILS.email.text);
    expect(await page.locator(`${W} > p:nth-of-type(2)`).textContent()).toBe(CONTACT_DETAILS.website.text);
    const site = page.locator(`${W} > p:nth-of-type(2) > a`);
    await expect(site).toHaveAttribute("href", CONTACT_DETAILS.website.href);
    await expect(site).toHaveAttribute("target", "_blank");
    await expect(site).toHaveAttribute("rel", "noopener");
    await expect(page.locator(`${W} > p:nth-of-type(3) > a`)).toHaveAttribute("href", CONTACT_DETAILS.action.href);
    await expect(page.locator(`${M} form, ${M} input, ${M} textarea, ${M} select`)).toHaveCount(0); // the approved page has no form
    const staticPage = await browser.newPage();
    await openStatic(staticPage, "contact");
    const bg = (p: Page) => p.locator(HERO).evaluate((e) => getComputedStyle(e).backgroundImage.replace(/https?:\/\/[^/]+/g, ""));
    expect(await bg(page)).toBe(await bg(staticPage));
    expect(await bg(page)).toContain("/assets/banners/contact-banner.webp");
    await expect(staticPage.locator(`${M} form, ${M} input, ${M} textarea, ${M} select`)).toHaveCount(0);
    await staticPage.close();
    expect(problems).toEqual([]);
  });

  test("Contact Us buttons and links across the site open this page", async ({ page }) => {
    const sources: Array<[string, string]> = [
      ["/", '.hx-hero a[href="/contact/"], main a[href="/contact/"]'],
      ["/services/", 'main a[href="/contact/"]'],
      ["/team/", 'header a[href="/contact/"], footer a[href="/contact/"]'], // header link; on phones it sits in the closed menu, so the footer one
    ];
    for (const [from, sel] of sources) {
      await page.goto(from);
      await page.waitForLoadState("networkidle");
      await page.locator(sel).filter({ visible: true }).first().click();
      await page.waitForURL((u) => u.pathname === "/contact/");
      await expect(page.locator("h1")).toHaveText(CONTACT_HERO.title.text);
    }
    await page.goto("/#contact"); // old static-site link
    await page.waitForURL((u) => u.pathname === "/contact/");
  });

  test("keyboard: Tab order matches the static page; both links show a visible focus ring", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "contact");
    await openNext(page, "contact");
    const order = (p: Page) => p.locator(`${M} a[href], ${M} button`).evaluateAll((els) => els.map((e) => `${e.tagName} ${(e as HTMLElement).innerText.trim()}`));
    expect(await order(page)).toEqual(await order(staticPage));
    await staticPage.close();
    await page.keyboard.press("Shift");
    for (const sel of [`${W} > p:nth-of-type(2) > a`, `${W} > p:nth-of-type(3) > a`]) {
      await page.locator(sel).focus();
      expect(await page.locator(sel).evaluate((e) => e.matches(":focus-visible") && getComputedStyle(e).outlineStyle !== "none")).toBe(true);
    }
  });

  test("no accessibility violations; nothing clipped (as on the static site); no overflow", async ({ page, browser }) => {
    await openNext(page, "contact");
    const result = await new AxeBuilder({ page }).include(M).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    const scan = (p: Page) =>
      p.locator(`${M} *`).evaluateAll((els) =>
        els.map((e) => {
          const cs = getComputedStyle(e);
          const over = e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
          return { tag: e.tagName, text: e.textContent?.slice(0, 40), hidden: over && (cs.overflowX !== "visible" || cs.overflowY !== "visible"), over, inButton: !e.closest("article") };
        }),
      );
    const all = await scan(page);
    expect(all.filter((e) => e.hidden).map((e) => e.text)).toEqual([]);
    // UI Update 15 added a decorative pin (an <svg> and its two paths) to each office card; the static
    // page has none, so they are left out of the element-by-element comparison (contact-offices.spec.ts
    // checks them).
    const mine = all.filter((e) => !["svg", "path"].includes(e.tag) || e.inButton);
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "contact");
    // The static banner holds one more element: the hidden accent line (display:none).
    const theirs = (await scan(staticPage)).filter((e, i, all) => !(e.tag === "DIV" && e.text === "" && all[i - 1]?.tag === "DIV"));
    await staticPage.close();
    expect(mine.map((e) => `${e.tag} ${e.over}`)).toEqual(theirs.map((e) => `${e.tag} ${e.over}`));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
