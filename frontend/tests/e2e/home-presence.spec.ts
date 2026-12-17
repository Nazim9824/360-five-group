import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import path from "node:path";
import { HOME_PRESENCE } from "../../src/data/home";
import { HOME_ANCHORS } from "../../src/lib/routes";
import { watchPage } from "./helpers";
import { differences, measure, openNext, openStatic, type Part } from "./static-compare";

/*
 * Homepage Our Regional Presence and Our Expansion Roadmap (Phase 06D), compared with the approved
 * static section (<section class="hx-section hx-presence" id="regional-stage">). Both sites use the
 * same element structure, so one selector finds the element on each. Compared: computed styles and
 * each element's position and size, with no country selected (as on page load) and after selecting
 * each country in turn, plus the lines of every text.
 */
const S = "#regional-stage";
const GRID = `${S} > div > div:first-child`;
const ROADMAP = `${S} > div > div:nth-child(2)`;
// Found the same way on both sites (the cards' wrapper changed in UI Update 06).
const node = (n: number) => `${GRID} [role="group"] > button:nth-child(${n})`;
const PARTS: Part[] = [
  { name: "section", sel: S },
  { name: "wrap", sel: `${S} > div` },
  { name: "intro", sel: `${GRID} > div:first-child` },
  { name: "title", sel: `${GRID} h2` },
  { name: "introduction", sel: `${GRID} > div:first-child > p` },
  { name: "cards group", sel: `${GRID} [role="group"]` },
  ...HOME_PRESENCE.countries.flatMap((c, i) => [
    { name: `${c.country} card`, sel: node(i + 1) },
    { name: `${c.country} label`, sel: `${node(i + 1)} > small` },
    { name: `${c.country} name`, sel: `${node(i + 1)} > strong` },
    { name: `${c.country} arrow`, sel: `${node(i + 1)} > span` },
    { name: `${c.country} arrow icon`, sel: `${node(i + 1)} > span > svg` },
  ]),
  { name: "roadmap", sel: ROADMAP },
  { name: "roadmap left", sel: `${ROADMAP} > div` },
  { name: "roadmap label", sel: `${ROADMAP} > div > p` },
  { name: "roadmap list", sel: `${ROADMAP} ul` },
  ...HOME_PRESENCE.roadmap.countries.map((c, i) => ({ name: `chip ${c}`, sel: `${ROADMAP} ul > li:nth-child(${i + 1})` })),
  { name: "roadmap text", sel: `${ROADMAP} > p` },
];
const TEXTS = PARTS.filter((p) => ["title", "introduction"].includes(p.name) || p.name.endsWith(" name"));
/*
 * UI Update 06: the selected address moved from a card below the country cards to the left column
 * (tested in presence-address.spec.ts). Still compared with the static site: the heading, the
 * introduction and the three country cards (unchanged), in every state, and the roadmap while no
 * country is selected (a selected address no longer adds height below the cards).
 */
// UI Update 23 redesigned the Expansion Roadmap (REDESIGNED.homeRoadmap, tested in
// roadmap-names.spec.ts), which also changes the section's height: it is left out in every state.
const WITHOUT_ROADMAP = PARTS.filter((p) => !["section", "wrap"].includes(p.name) && !p.name.startsWith("roadmap") && !p.name.startsWith("chip "));
// The cards' wrapper is new (UI Update 06): on narrow screens its 32px space above the cards is a margin
// instead of the static grid's gap (the cards are at the same place, compared by their boxes).
const NEW_WRAPPER = /cards group · (margin-top|min-height):/;

const lines = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => {
    if (!el.getClientRects().length) return 0;
    const range = document.createRange();
    range.selectNodeContents(el);
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
  });

async function compare(staticPage: Page, nextPage: Page, label: string, parts: Part[] = WITHOUT_ROADMAP) {
  // Positions are measured from the section's own top: About Us above it was redesigned (UI Update 04).
  const out = differences(await measure(staticPage, parts, undefined, PARTS[0]!.sel), await measure(nextPage, parts, undefined, PARTS[0]!.sel), label).filter((d) => !NEW_WRAPPER.test(d));
  for (const { name, sel } of TEXTS.filter((t) => parts.includes(t))) {
    const a = await lines(staticPage, sel);
    const b = await lines(nextPage, sel);
    if (a !== b) out.push(`${label} · ${name}: ${a} lines on the static site vs ${b} migrated`);
  }
  for (const [i, c] of HOME_PRESENCE.countries.entries()) {
    const a = await staticPage.locator(node(i + 1)).getAttribute("aria-pressed");
    const b = await nextPage.locator(node(i + 1)).getAttribute("aria-pressed");
    if (a !== b) out.push(`${label} · ${c.country} aria-pressed: static "${a}" vs migrated "${b}"`);
  }
  const a = await staticPage.locator(`#${HOME_PRESENCE.infoId}`).textContent();
  const b = await nextPage.locator(`#${HOME_PRESENCE.infoId}`).evaluate((el) => ((el as HTMLElement).hidden ? "" : (el as HTMLElement).innerText));
  if (a !== b) out.push(`${label} · address text: static "${a}" vs migrated "${b}"`);
  return out;
}

/** Selects a country (on the migrated site, retries until the page has finished starting up). */
async function select(page: Page, n: number) {
  const button = page.locator(node(n));
  await expect(async () => {
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true", { timeout: 500 });
  }).toPass({ timeout: 10_000 });
}

test.describe("homepage Regional Presence matches the approved static site", () => {
  test("no country selected (page load), then each country selected", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "home");
    await openNext(page, "home");
    const width = page.viewportSize()!.width;
    const mismatches = await compare(staticPage, page, `${width}px · nothing selected`);
    for (const [i, c] of HOME_PRESENCE.countries.entries()) {
      await select(staticPage, i + 1);
      await select(page, i + 1);
      await staticPage.mouse.move(0, 0);
      await page.mouse.move(0, 0);
      mismatches.push(...(await compare(staticPage, page, `${width}px · ${c.country} selected`, WITHOUT_ROADMAP)));
    }
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  test("just below, at and above each breakpoint", async ({ page, browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the widths are set by this test; once is enough");
    test.setTimeout(240_000);
    const staticPage = await browser.newPage();
    await openStatic(staticPage, "home");
    await openNext(page, "home");
    // Nothing selected (the address has its own tests; the roadmap, redesigned in UI Update 23, too).
    const mismatches: string[] = [];
    // Columns stack at 900; cards get smaller at 900 and 430; chips at 430; gutters change at 1080, 760, 430, 370.
    const widths = [1920, 1081, 1080, 1079, 901, 900, 899, 761, 760, 759, 431, 430, 429, 371, 370, 369, 320];
    for (const width of widths) {
      await staticPage.setViewportSize({ width, height: 900 });
      await page.setViewportSize({ width, height: 900 });
      mismatches.push(...(await compare(staticPage, page, `${width}px`)));
    }
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  for (const mode of ["hover", "keyboard focus"] as const) {
    test(`country cards: ${mode} state`, async ({ page, browser }) => {
      const staticPage = await browser.newPage({ viewport: page.viewportSize() });
      await openStatic(staticPage, "home");
      await openNext(page, "home");
      const props =
        mode === "hover"
          ? ["background-color", "box-shadow", "color"]
          : ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow"];
      const mismatches: string[] = [];
      for (const [i, c] of HOME_PRESENCE.countries.entries()) {
        const read = async (p: Page) => {
          const el = p.locator(node(i + 1));
          await el.scrollIntoViewIfNeeded();
          if (mode === "hover") await el.hover();
          else {
            await p.keyboard.press("Shift");
            await el.focus();
          }
          await p.waitForTimeout(250);
          const style = (sel: string) => p.locator(sel).evaluate((n, list) => Object.fromEntries(list.map((k) => [k, getComputedStyle(n).getPropertyValue(k)])), props);
          return { card: await style(node(i + 1)), arrow: await style(`${node(i + 1)} > span`) };
        };
        const a = await read(staticPage);
        const b = await read(page);
        for (const part of ["card", "arrow"] as const)
          for (const k of props) if (a[part][k] !== b[part][k]) mismatches.push(`${c.country} ${part} ${mode} · ${k}: static "${a[part][k]}" vs migrated "${b[part][k]}"`);
        await staticPage.mouse.move(0, 0);
        await page.mouse.move(0, 0);
      }
      await staticPage.close();
      expect(mismatches).toEqual([]);
    });
  }
});

test.describe("homepage Regional Presence: behaviour, content and accessibility", () => {
  test("approved text; nothing selected at first; each choice shows its own address in the one panel", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/");
    const section = page.locator(S);
    await expect(section.locator("h2")).toHaveText(HOME_PRESENCE.title.text);
    await expect(section.locator("h2")).toHaveAttribute("data-source", String(HOME_PRESENCE.title.source));
    await expect(page.locator(`${GRID} > div:first-child > p`)).toHaveText(HOME_PRESENCE.intro.text);
    const group = page.getByRole("group", { name: HOME_PRESENCE.groupLabel });
    const buttons = group.getByRole("button");
    await expect(buttons).toHaveCount(3);
    for (const [i, c] of HOME_PRESENCE.countries.entries()) {
      await expect(buttons.nth(i)).toHaveText(c.label + c.name);
      await expect(buttons.nth(i)).toHaveAttribute("aria-pressed", "false");
    }
    await expect(page.locator(`[id="${HOME_PRESENCE.infoId}"]`)).toHaveCount(1); // one panel only
    const panel = page.locator(`#${HOME_PRESENCE.infoId}`);
    await expect(panel).toBeHidden();
    for (const [i, c] of HOME_PRESENCE.countries.entries()) {
      await select(page, i + 1);
      for (const j of [0, 1, 2]) await expect(buttons.nth(j)).toHaveAttribute("aria-pressed", String(i === j));
      await expect(panel).toBeVisible();
      // The approved address, word for word, with its line breaks (UI Update 06: its first line is shown as a heading).
      expect(await panel.evaluate((el) => (el as HTMLElement).innerText)).toBe(c.address);
      await expect(panel.locator("xpath=..")).toHaveAttribute("aria-live", "polite");
    }
    const chips = page.getByRole("list", { name: HOME_PRESENCE.roadmap.label }).locator("li");
    await expect(chips).toHaveText([...HOME_PRESENCE.roadmap.countries]);
    // UI Update 23: the eyebrow and the paragraph sit in a two-column grid above the country names.
    await expect(page.locator(`${ROADMAP} > div:first-child > div > p`)).toHaveText(HOME_PRESENCE.roadmap.eyebrow);
    await expect(page.locator(`${ROADMAP} > div:first-child > p`)).toHaveText(HOME_PRESENCE.roadmap.text.text);
    await expect(page.locator(`${ROADMAP} > div:first-child > p`)).toHaveAttribute("data-source", String(HOME_PRESENCE.roadmap.text.source));
    expect(await page.locator("main > section").nth(3).getAttribute("id")).toBe(HOME_PRESENCE.id);
    expect(problems).toEqual([]); // includes React hydration errors, which are logged to the console
  });

  test("keyboard: Tab reaches each card with a visible focus ring; Enter and Space select it", async ({ page }) => {
    await openNext(page, "home");
    await select(page, 1); // wait until the page has started (this click selects Singapore)
    await page.keyboard.press("Shift"); // from here on the visitor uses the keyboard
    await page.locator(node(1)).focus();
    for (const [i, c] of HOME_PRESENCE.countries.entries()) {
      if (i > 0) await page.keyboard.press("Tab");
      const focused = page.locator(":focus");
      await expect(focused).toHaveText(c.label + c.name);
      expect(await focused.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("solid");
      await page.keyboard.press(i % 2 ? "Space" : "Enter");
      await expect(focused).toHaveAttribute("aria-pressed", "true");
      expect(await page.locator(`#${HOME_PRESENCE.infoId}`).evaluate((el) => (el as HTMLElement).innerText)).toBe(c.address);
    }
  });

  test("hydration: the server page already has the section, unselected; no errors while it starts", async ({ page }) => {
    const html = await (await page.request.get("/")).text();
    expect(html).toContain(`id="${HOME_PRESENCE.id}"`);
    expect(html.match(/aria-pressed="false"/g)?.length).toBe(3);
    expect(html).toMatch(new RegExp(`<div id="${HOME_PRESENCE.infoId}"[^>]*hidden=""`));
    const problems = watchPage(page);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await select(page, 2);
    expect(problems).toEqual([]);
  });

  test("links: section addresses land on the section; the card picture is the original file", async ({ page, context }) => {
    // Each address in a fresh page, as when a visitor follows a link. (Moving between sections inside
    // one page, which scrolls smoothly, is covered by anchors.spec.ts.)
    for (const anchor of HOME_ANCHORS) {
      const fresh = await context.newPage();
      await fresh.goto(`/#${anchor}`);
      await expect(fresh.locator(`#${anchor}`)).toBeVisible();
      await expect(fresh.locator(`#${anchor} h2`)).toBeInViewport();
      await fresh.close();
    }
    const served = await page.request.get("/assets/presence/presence-card-gradient.webp");
    expect(served.status()).toBe(200);
    const original = readFileSync(path.resolve(__dirname, "../reference/static-site/assets/presence/presence-card-gradient.webp"));
    expect(Buffer.from(await served.body()).equals(original)).toBe(true);
    await page.goto("/");
    const bg = await page.locator(node(1)).evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(bg).toContain("/assets/presence/presence-card-gradient.webp");
  });

  test("no accessibility violations (with and without a selection), nothing clipped, no overflow", async ({ page }) => {
    // The roadmap names move into place with the scroll (UI Update 23): checked once in place.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openNext(page, "home");
    const axe = () =>
      new AxeBuilder({ page }).include(S).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect((await axe()).violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    await select(page, 2);
    expect((await axe()).violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    const clipped = await page.locator(`${S} button, ${S} li, #${HOME_PRESENCE.infoId}`).evaluateAll((els) =>
      els.filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent),
    );
    expect(clipped).toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
