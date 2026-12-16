import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { CONTACT_DETAILS } from "../../src/content/contact-page";
import { HOME_ABOUT } from "../../src/content/home";
import { watchPage } from "./helpers";

/*
 * UI Update 20: the Contact Us content as an editorial layout on white (REDESIGNED.contactDetails),
 * replacing the UI Update 15 office cards: the company name with the Email button on the right; four
 * top-aligned columns (Singapore, India, Cambodia, Business Inquiry after a thin divider); the approved
 * homepage statement in two tones; three square grey picture places. Every approved address line,
 * the email address and the website link are checked here, character for character.
 */
const W = 'main[data-page="contact"] > section:nth-of-type(2) > div';
const COL = "[data-contact-column]";
const PIC = "[data-contact-picture]";
const INK = "rgb(29, 35, 42)";
const MUTED = "rgb(108, 115, 123)";
const width = (page: Page) => page.viewportSize()!.width;

async function open(page: Page) {
  await page.goto("/contact/");
  await page.evaluate(() => document.fonts.ready);
}

const boxes = (page: Page, sel: string) =>
  page.locator(sel).evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ left: Math.round(r.left), top: Math.round(r.top), w: +r.width.toFixed(1), h: +r.height.toFixed(1) })));

test.describe("UI Update 20: Contact Us editorial layout", () => {
  test("company name and the Email button on one row (desktop), button below on phones; button unchanged", async ({ page }) => {
    const problems = watchPage(page);
    await open(page);
    const h2 = page.locator(`${W} h2`);
    await expect(h2).toHaveText(CONTACT_DETAILS.company.text);
    await expect(h2).toHaveAttribute("data-source", String(CONTACT_DETAILS.company.source));
    const button = page.locator(`${W} a[href="${CONTACT_DETAILS.action.href}"]`).filter({ hasText: CONTACT_DETAILS.action.label });
    await expect(button).toHaveCount(1);
    expect(await button.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe("rgb(215, 25, 32)");
    const [t, b] = [await h2.boundingBox(), await button.boundingBox()];
    if (width(page) > 760) {
      expect(Math.abs(t!.y + t!.height / 2 - (b!.y + b!.height / 2))).toBeLessThanOrEqual(2); // same row, centred
      expect(b!.x).toBeGreaterThan(t!.x + t!.width);
    } else {
      expect(b!.y).toBeGreaterThanOrEqual(t!.y + t!.height);
    }
    expect(problems).toEqual([]);
  });

  test("four columns: the approved address lines in order, character for character; email and website links", async ({ page }) => {
    await open(page);
    const cols = page.locator(COL);
    await expect(cols).toHaveCount(4);
    for (const [i, office] of CONTACT_DETAILS.offices.entries()) {
      const col = cols.nth(i);
      await expect(col.locator("h3")).toHaveText(office.place);
      await expect(col.locator("h3")).toHaveAttribute("data-source", String(office.title.source));
      const lines = col.locator("address > span");
      await expect(lines).toHaveCount(office.lines.length);
      for (const [k, line] of office.lines.entries()) {
        expect(await lines.nth(k).textContent()).toBe(line.text);
        await expect(lines.nth(k)).toHaveAttribute("data-source", String(line.source));
        await expect(lines.nth(k)).toBeVisible();
      }
    }
    await expect(cols.nth(0).locator("p")).toHaveText("Regional Headquarters");
    const inquiry = cols.nth(3);
    await expect(inquiry.locator("h3")).toHaveText(CONTACT_DETAILS.inquiry.title);
    // The approved "Email: md@360fivegroup.com" and "Website: www.360fivegroup.com" as label and value.
    expect(`${CONTACT_DETAILS.inquiry.emailLabel}: ${CONTACT_DETAILS.inquiry.emailAddress}`).toBe(CONTACT_DETAILS.email.text);
    expect(`${CONTACT_DETAILS.inquiry.websiteLabel}: ${CONTACT_DETAILS.website.label}`).toBe(CONTACT_DETAILS.website.text);
    const mail = inquiry.locator(`a[href="${CONTACT_DETAILS.action.href}"]`);
    await expect(mail).toHaveText(CONTACT_DETAILS.inquiry.emailAddress);
    const site = inquiry.locator(`a[href="${CONTACT_DETAILS.website.href}"]`);
    await expect(site).toHaveText(CONTACT_DETAILS.website.label);
    await expect(site).toHaveAttribute("target", "_blank");
    await expect(site).toHaveAttribute("rel", "noopener");
    await expect(page.locator("main form, main input, main textarea, main select")).toHaveCount(0);
  });

  test("layout: four in a row from 1024px with a divider before Business Inquiry; two by two on tablets; stacked on phones", async ({ page }) => {
    await open(page);
    const b = await boxes(page, COL);
    const divider = await page.locator(COL).nth(3).evaluate((e) => getComputedStyle(e).borderLeftWidth);
    const look = await page.locator(COL).evaluateAll((els) => els.map((e) => { const cs = getComputedStyle(e); return `${cs.backgroundColor} ${cs.borderRadius} ${cs.boxShadow}`; }));
    expect(new Set(look)).toEqual(new Set(["rgba(0, 0, 0, 0) 0px none"])); // no cards
    if (width(page) >= 1024) {
      expect(new Set(b.map((x) => x.top)).size).toBe(1);
      expect(new Set(b.map((x) => x.w)).size).toBe(1);
      expect(divider).toBe("1px");
    } else if (width(page) > 760) {
      expect(b[0]!.top).toBe(b[1]!.top);
      expect(b[2]!.top).toBe(b[3]!.top);
      expect(b[2]!.top).toBeGreaterThan(b[0]!.top);
      expect(b[0]!.left).toBe(b[2]!.left);
      expect(divider).toBe("0px");
    } else {
      for (let i = 1; i < 4; i++) expect(b[i]!.top).toBeGreaterThan(b[i - 1]!.top);
      expect(new Set(b.map((x) => x.left)).size).toBe(1);
      expect(divider).toBe("0px");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });

  test("the approved statement, in near-black then grey, below the columns", async ({ page }) => {
    await open(page);
    const p = page.locator(`${W} > p[data-source="${HOME_ABOUT.promise.source}"]`);
    expect(await p.textContent()).toBe(HOME_ABOUT.promise.text);
    const parts = await p.locator("span").evaluateAll((s) => s.map((e) => [e.textContent, getComputedStyle(e).color, getComputedStyle(e).fontWeight]));
    expect(parts).toEqual([
      ["From market entry to business expansion, ", INK, "500"],
      ["we are your partner in navigating opportunities across borders.", MUTED, "500"],
    ]);
    const [cols, statement] = [await boxes(page, COL), await p.boundingBox()];
    expect(statement!.y).toBeGreaterThan(Math.max(...cols.map((c) => c.top + c.h)));
  });

  test("three square grey picture places, square corners, one row on tablet and desktop, stacked on phones; no text", async ({ page }) => {
    await open(page);
    const pics = page.locator(PIC);
    await expect(pics).toHaveCount(3);
    expect(await pics.evaluateAll((els) => els.map((e) => e.getAttribute("data-contact-picture")))).toEqual(["Singapore", "India", "Cambodia"]);
    const look = await pics.evaluateAll((els) => els.map((e) => { const cs = getComputedStyle(e); return [cs.backgroundColor, cs.borderRadius, e.textContent, e.children.length]; }));
    for (const l of look) expect(l).toEqual(["rgb(240, 240, 240)", "0px", "", 0]);
    await expect(page.locator(`${W} [aria-hidden="true"]:has(${PIC})`)).toHaveCount(1);
    const b = await boxes(page, PIC);
    for (const x of b) expect(Math.abs(x.w - x.h)).toBeLessThanOrEqual(0.5);
    expect(new Set(b.map((x) => x.w)).size).toBe(1);
    if (width(page) > 760) expect(new Set(b.map((x) => x.top)).size).toBe(1);
    else for (let i = 1; i < 3; i++) expect(b[i]!.top).toBeGreaterThan(b[i - 1]!.top);
  });

  test("no accessibility violations (contrast included); visible focus on the links and button", async ({ page }) => {
    await open(page);
    const result = await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    await page.keyboard.press("Shift");
    for (const a of await page.locator(`${W} a`).all()) {
      await a.focus();
      expect(await a.evaluate((e) => e.matches(":focus-visible") && getComputedStyle(e).outlineStyle !== "none")).toBe(true);
    }
  });
});
