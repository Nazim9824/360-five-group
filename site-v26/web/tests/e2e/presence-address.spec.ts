import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { HOME_PRESENCE } from "../../src/content/home";
import { watchPage } from "./helpers";

/*
 * UI Update 06: homepage Our Regional Presence. The selected country's address is shown in the left
 * column, below the introduction (wide screens), or directly below the three cards (900px and
 * narrower): plain text with a red location pin beside its first line, no card. The three country
 * cards are unchanged (still compared with the static site in home-presence.spec.ts).
 */
const S = "#regional-stage";
const WIDTHS = [1440, 1024, 768, 430, 390, 360, 320];
const card = (page: Page, n: number) => page.locator(`${S} [role="group"] > button`).nth(n);
const panel = (page: Page) => page.locator(`#${HOME_PRESENCE.infoId}`);

async function choose(page: Page, n: number) {
  await expect(async () => {
    await card(page, n).click();
    await expect(card(page, n)).toHaveAttribute("aria-pressed", "true", { timeout: 500 });
  }).toPass({ timeout: 10_000 });
}

const boxes = (page: Page) =>
  page.evaluate((s) => {
    const r = (sel: string) => document.querySelector(sel)!.getBoundingClientRect().toJSON() as DOMRect;
    const buttons = [...document.querySelectorAll(`${s} [role="group"] > button`)].map((b) => b.getBoundingClientRect());
    return {
      intro: r(`${s} h2 + p`),
      title: r(`${s} h2`),
      panel: r("#country-info"),
      cards: { left: Math.min(...buttons.map((b) => b.left)), top: buttons[0]!.top, bottom: buttons[2]!.bottom },
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  }, S);

test.describe("homepage Regional Presence: the selected address (UI Update 06)", () => {
  test("each country shows only its own approved address, at every width; layout left/right or stacked", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the widths are set by this test; once is enough");
    const problems = watchPage(page);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await expect(panel(page)).toBeHidden(); // nothing selected at first, as before
      for (const [i, c] of HOME_PRESENCE.countries.entries()) {
        await choose(page, i);
        const at = `${width}px · ${c.country}`;
        await expect(panel(page), at).toBeVisible();
        expect(await panel(page).evaluate((el) => (el as HTMLElement).innerText), at).toBe(c.address);
        await expect(page.locator(`${S} [id="${HOME_PRESENCE.infoId}"]`), at).toHaveCount(1);
        for (const other of HOME_PRESENCE.countries.filter((o) => o !== c)) {
          expect(await page.locator(S).innerText(), at).not.toContain(other.address.split("\n")[1]!); // one address at a time
        }
        const b = await boxes(page);
        expect(b.overflow, at).toBeLessThanOrEqual(0);
        if (width > 900) {
          // Left column, below the introduction; the cards on the right.
          expect(b.panel.left, at).toBeCloseTo(b.intro.left, 0);
          expect(b.panel.top, at).toBeGreaterThan(b.intro.bottom);
          expect(b.panel.right, at).toBeLessThan(b.cards.left);
          expect(b.cards.top, at).toBeCloseTo(b.title.top, 0);
        } else {
          // Stacked: introduction, the cards, then the address right below them.
          expect(b.cards.top, at).toBeGreaterThan(b.intro.bottom);
          expect(b.panel.top, at).toBeGreaterThan(b.cards.bottom);
          expect(b.panel.top - b.cards.bottom, at).toBeLessThanOrEqual(32);
          expect(b.panel.left, at).toBeCloseTo(b.cards.left, 0);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  test("plain text on white with a red pin beside the first line; nothing clipped; accessible", async ({ page }) => {
    await page.goto("/");
    await choose(page, 1);
    const look = await panel(page).evaluate((el) => {
      const cs = getComputedStyle(el);
      const pin = el.querySelector("svg")!;
      const first = pin.parentElement!.getBoundingClientRect();
      const p = pin.getBoundingClientRect();
      return {
        border: cs.borderTopStyle,
        background: cs.backgroundColor,
        colour: cs.color,
        pinFill: getComputedStyle(pin).fill,
        pinHidden: pin.getAttribute("aria-hidden"),
        pinBesideFirstLine: p.top >= first.top - 1 && p.bottom <= first.bottom + 1,
        clipped: el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1,
      };
    });
    expect(look).toEqual({
      border: "none",
      background: "rgba(0, 0, 0, 0)",
      colour: "rgb(17, 17, 17)",
      pinFill: "rgb(215, 25, 32)",
      pinHidden: "true",
      pinBesideFirstLine: true,
      clipped: false,
    });
    await expect(panel(page).locator("xpath=..")).toHaveAttribute("aria-live", "polite");
    const axe = await new AxeBuilder({ page }).include(S).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(axe.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  test("keyboard: Tab to each card, Enter or Space shows its address", async ({ page }) => {
    await page.goto("/");
    await choose(page, 0); // the page has started
    await page.keyboard.press("Shift");
    await card(page, 0).focus();
    for (const [i, c] of HOME_PRESENCE.countries.entries()) {
      if (i > 0) await page.keyboard.press("Tab");
      await expect(card(page, i)).toBeFocused();
      await page.keyboard.press(i % 2 ? "Space" : "Enter");
      expect(await panel(page).evaluate((el) => (el as HTMLElement).innerText)).toBe(c.address);
    }
  });

  test("phones: after tapping a card, its address is on screen", async ({ browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "runs once, with its own phone");
    for (const width of [430, 390, 360, 320]) {
      const context = await browser.newContext({ viewport: { width, height: 740 }, hasTouch: true, isMobile: true, baseURL: info.project.use.baseURL });
      const page = await context.newPage();
      await page.goto("/");
      for (const n of [0, 1, 2]) {
        await card(page, n).scrollIntoViewIfNeeded();
        await expect(async () => {
          await card(page, n).tap();
          await expect(card(page, n)).toHaveAttribute("aria-pressed", "true", { timeout: 500 });
        }).toPass({ timeout: 10_000 });
        // The whole address is on screen, right below the cards
        // (the page may scroll it into view smoothly)
        await expect.poll(() => panel(page).evaluate((el) => el.getBoundingClientRect().bottom), { message: `${width}px card ${n + 1}` }).toBeLessThanOrEqual(741); // within a pixel of the bottom
      }
      await context.close();
    }
  });
});
