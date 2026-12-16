import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { CONTACT_DETAILS, CONTACT_HERO } from "../../src/content/contact-page";
import { watchPage } from "./helpers";
import { differences, measure, openNext, openStatic, type Part } from "./static-compare";

/*
 * The Contact Us page (Phase 09), compared with the approved static page (<template id="page-contact">).
 * Since UI Update 20 only the banner header is compared part by part: the content below it is an
 * editorial layout (REDESIGNED.contactDetails) with no static counterpart, tested in
 * contact-details.spec.ts (every approved address line, email address and website link). The
 * approved page has no contact form. Compared: computed styles, each element's position and size,
 * the text and its lines.
 */
const M = 'main[data-page="contact"]';
const HERO = `${M} > section:nth-of-type(1)`;
const DETAILS = `${M} > section:nth-of-type(2)`;
const W = `${DETAILS} > div`;
/* The links in the content: static (website link, then Email button) and migrated (Email button,
   email address, website link). */
const STATIC_SITE = `${W} > p:nth-of-type(2) > a`;
const STATIC_BUTTON = `${W} > p:nth-of-type(3) > a`;
const SITE = `${W} a[href="${CONTACT_DETAILS.website.href}"]`;
const BUTTON = `${W} a[href="${CONTACT_DETAILS.action.href}"]:has(svg)`;
const PARTS: Part[] = [
  { name: "header", sel: HERO },
  { name: "header wrap", sel: `${HERO} > div` },
  { name: "header title", sel: `${HERO} h1` },
  { name: "header text", sel: `${HERO} p` },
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
  // The content below the banner starts where it did (its height changed with UI Update 20).
  const top = (p: Page) => p.locator(DETAILS).evaluate((e) => Math.round(e.getBoundingClientRect().top + scrollY));
  const [ta, tb] = [await top(staticPage), await top(nextPage)];
  if (ta !== tb) out.push(`${label} · content top: static ${ta} vs migrated ${tb}`);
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
      // The same link and button styles as on the static page (UI Update 20 moved them, not restyled them).
      for (const [mine, theirs] of [[SITE, STATIC_SITE], [BUTTON, STATIC_BUTTON]] as const) expect(await read(page, mine)).toEqual(await read(staticPage, theirs));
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
    // The content's text, line by line, is checked in contact-details.spec.ts (UI Update 20).
    await expect(page.locator(`${W} h2`)).toHaveText(CONTACT_DETAILS.company.text);
    const site = page.locator(SITE);
    await expect(site).toHaveText(CONTACT_DETAILS.website.label);
    await expect(site).toHaveAttribute("target", "_blank");
    await expect(site).toHaveAttribute("rel", "noopener");
    await expect(page.locator(BUTTON)).toHaveText(CONTACT_DETAILS.action.label);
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

  test("keyboard: Tab order is the static page's, with UI Update 20's order in the content; visible focus rings", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "contact");
    await openNext(page, "contact");
    const order = (p: Page) => p.locator(`${M} a[href], ${M} button`).evaluateAll((els) => els.map((e) => `${e.tagName} ${(e as HTMLElement).innerText.trim()}`));
    // UI Update 20: the Email button (beside the company name), then the email address and the website link.
    const theirs = await order(staticPage);
    const site = theirs.findIndex((t) => t === `A ${CONTACT_DETAILS.website.label}`);
    expect(theirs[site + 1]).toBe(`A ${CONTACT_DETAILS.action.label}`);
    const expected = [...theirs.slice(0, site), theirs[site + 1]!, `A ${CONTACT_DETAILS.inquiry.emailAddress}`, theirs[site]!, ...theirs.slice(site + 2)];
    expect(await order(page)).toEqual(expected);
    await staticPage.close();
    await page.keyboard.press("Shift");
    for (const sel of [SITE, BUTTON]) {
      await page.locator(sel).focus();
      expect(await page.locator(sel).evaluate((e) => e.matches(":focus-visible") && getComputedStyle(e).outlineStyle !== "none")).toBe(true);
    }
  });

  test("no accessibility violations; nothing clipped (banner: as on the static site); no overflow", async ({ page, browser }) => {
    await openNext(page, "contact");
    const result = await new AxeBuilder({ page }).include(M).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    const scan = (p: Page, sel = `${M} *`) =>
      p.locator(sel).evaluateAll((els) =>
        els.map((e) => {
          const cs = getComputedStyle(e);
          const over = e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1;
          return { tag: e.tagName, text: e.textContent?.slice(0, 40), hidden: over && (cs.overflowX !== "visible" || cs.overflowY !== "visible"), over, inButton: !e.closest("article") };
        }),
      );
    const all = await scan(page);
    expect(all.filter((e) => e.hidden).map((e) => e.text)).toEqual([]);
    // Element by element, the banner is compared with the static page (the content below it was
    // redesigned in UI Update 20, see contact-details.spec.ts).
    const mine = await scan(page, `${HERO} *`);
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "contact");
    // The static banner holds one more element: the hidden accent line (display:none).
    const theirs = (await scan(staticPage, `${HERO} *`)).filter((e, i, all) => !(e.tag === "DIV" && e.text === "" && all[i - 1]?.tag === "DIV"));
    await staticPage.close();
    expect(mine.map((e) => `${e.tag} ${e.over}`)).toEqual(theirs.map((e) => `${e.tag} ${e.over}`));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
