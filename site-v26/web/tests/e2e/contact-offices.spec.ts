import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { CONTACT_DETAILS } from "../../src/content/contact-page";
import { watchPage } from "./helpers";

/*
 * UI Update 15: the three Contact Us office cards. Near-black with white text, 16px corners, the
 * owner's location pin above each heading; with a mouse, only the hovered card turns brand red
 * (background only, 0.22s), and back on leave. Positions, sizes and text lines are also compared
 * with the static page (contact-page.spec.ts, with the change in approved-changes.ts).
 */
const GRID = 'main[data-page="contact"] > section:nth-of-type(2) > div > div';
const CARD = `${GRID} > article`;
const BLACK = "rgb(17, 17, 17)";
const RED = "rgb(215, 25, 32)";
const WHITE = "rgb(255, 255, 255)";
const PIN = "M11.9999 14.1699C9.86988 14.1699 8.12988 12.4399 8.12988 10.2999";
const isDesktop = (page: Page) => page.viewportSize()!.width >= 1024;

const look = (page: Page, n: number) =>
  page.locator(CARD).nth(n).evaluate((card) => {
    const cs = getComputedStyle(card);
    const r = card.getBoundingClientRect();
    return {
      background: cs.backgroundColor,
      box: `${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)}x${Math.round(r.height)}`,
      colours: [...card.querySelectorAll("h3, p, svg")].map((e) => getComputedStyle(e).color),
    };
  });

async function open(page: Page) {
  await page.goto("/contact/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(CARD).first().scrollIntoViewIfNeeded();
}

test.describe("UI Update 15: Contact Us office cards", () => {
  test("near-black cards, white text and pin, 16px corners, no border, shadow or gradient", async ({ page }) => {
    const problems = watchPage(page);
    await open(page);
    await expect(page.locator(CARD)).toHaveCount(3);
    for (let n = 0; n < 3; n++) {
      const card = page.locator(CARD).nth(n);
      const s = await card.evaluate((c) => {
        const cs = getComputedStyle(c);
        return { radius: cs.borderRadius, border: cs.borderTopWidth, shadow: cs.boxShadow, image: cs.backgroundImage, transform: cs.transform };
      });
      expect(s).toEqual({ radius: "16px", border: "0px", shadow: "none", image: "none", transform: "none" });
      const l = await look(page, n);
      expect(l.background).toBe(BLACK);
      expect(new Set(l.colours)).toEqual(new Set([WHITE]));
      // The owner's pin, first in the card, above the heading, decorative.
      const pin = card.locator("> svg:first-child");
      await expect(pin).toHaveAttribute("aria-hidden", "true");
      expect(await pin.locator("path").first().getAttribute("d")).toContain(PIN);
      const order = await card.evaluate((c) => {
        const [svg, h3] = [c.querySelector("svg")!.getBoundingClientRect(), c.querySelector("h3")!.getBoundingClientRect()];
        return { above: svg.bottom <= h3.top, sameLeft: Math.round(svg.left) === Math.round(h3.left), size: `${svg.width}x${svg.height}`, fill: getComputedStyle(c.querySelector("svg")!).fill };
      });
      expect(order).toEqual({ above: true, sameLeft: true, size: "28x28", fill: WHITE });
    }
    expect(problems).toEqual([]);
  });

  test("the approved headings and every address line, in order, unchanged", async ({ page }) => {
    await open(page);
    for (const [i, office] of CONTACT_DETAILS.offices.entries()) {
      const card = page.locator(CARD).nth(i);
      await expect(card.locator("h3")).toHaveText(office.title.text);
      await expect(card.locator("h3")).toHaveAttribute("data-source", String(office.title.source));
      const lines = card.locator("p");
      await expect(lines).toHaveCount(office.lines.length);
      for (const [k, line] of office.lines.entries()) {
        expect(await lines.nth(k).textContent()).toBe(line.text);
        await expect(lines.nth(k)).toHaveAttribute("data-source", String(line.source));
        await expect(lines.nth(k)).toBeVisible();
      }
    }
  });

  test("desktop: three equal cards in one row; tablet and phones: stacked, full width", async ({ page }) => {
    await open(page);
    const boxes = await page.locator(CARD).evaluateAll((cards) => cards.map((c) => c.getBoundingClientRect()).map((r) => ({ top: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) })));
    const grid = await page.locator(GRID).evaluate((g) => Math.round(g.getBoundingClientRect().width));
    if (page.viewportSize()!.width > 900) {
      expect(new Set(boxes.map((b) => b.top)).size).toBe(1);
      expect(new Set(boxes.map((b) => b.w)).size).toBe(1);
      expect(new Set(boxes.map((b) => b.h)).size).toBe(1);
    } else {
      expect(boxes[1]!.top).toBeGreaterThan(boxes[0]!.top);
      expect(boxes[2]!.top).toBeGreaterThan(boxes[1]!.top);
      for (const b of boxes) expect(b.w).toBe(grid);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });

  test("mouse hover: only the hovered card turns red, same size and place, text stays white; back to black on leave", async ({ page }) => {
    test.skip(!isDesktop(page), "hover with a mouse is checked on desktop");
    await open(page);
    const before = await look(page, 1);
    const transition = await page.locator(CARD).nth(1).evaluate((c) => [getComputedStyle(c).transitionProperty, getComputedStyle(c).transitionDuration]);
    expect(transition).toEqual(["background-color", "0.22s"]);
    await page.locator(CARD).nth(1).hover();
    await expect.poll(() => look(page, 1)).toEqual({ ...before, background: RED });
    for (const other of [0, 2]) expect((await look(page, other)).background).toBe(BLACK);
    await page.mouse.move(5, 5);
    await expect.poll(() => look(page, 1)).toEqual(before);
  });

  test("touch screens: no hover effect or animation, cards stay black", async ({ browser }, info) => {
    test.skip(info.project.name !== "chromium-390", "one phone run is enough");
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await open(page);
    const card = page.locator(CARD).first();
    expect(await card.evaluate((c) => getComputedStyle(c).transitionDuration)).toBe("0s");
    await card.tap();
    expect((await look(page, 0)).background).toBe(BLACK);
    await context.close();
  });

  test("the email, website and Email button below the cards are unchanged", async ({ page }) => {
    await open(page);
    const W = 'main[data-page="contact"] > section:nth-of-type(2) > div';
    await expect(page.locator(`${W} > p`).nth(0)).toHaveText(CONTACT_DETAILS.email.text);
    await expect(page.locator(`${W} > p`).nth(1)).toHaveText(CONTACT_DETAILS.website.text);
    await expect(page.locator(`${W} > p:nth-of-type(2) > a`)).toHaveAttribute("href", CONTACT_DETAILS.website.href);
    await expect(page.locator(`${W} > p:nth-of-type(3) > a`)).toHaveAttribute("href", CONTACT_DETAILS.action.href);
    await expect(page.locator(`${W} > p:nth-of-type(3) > a`)).toHaveText(CONTACT_DETAILS.action.label);
  });

  test("no accessibility violations (contrast included), at rest and with a card hovered", async ({ page }) => {
    await open(page);
    const scan = async () =>
      (await new AxeBuilder({ page }).include('main[data-page="contact"] > section:nth-of-type(2)').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze()).violations.map((v) => `${v.id}: ${v.help}`);
    expect(await scan()).toEqual([]);
    if (isDesktop(page)) {
      await page.locator(CARD).nth(0).hover();
      await expect.poll(() => look(page, 0).then((l) => l.background)).toBe(RED);
      expect(await scan()).toEqual([]);
    }
  });
});
