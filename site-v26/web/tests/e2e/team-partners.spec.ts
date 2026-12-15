import { expect, test, type Browser, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { TEAM_PARTNERS } from "../../src/content/team-page";
import { splitPartner } from "../../src/lib/partners";
import { watchPage } from "./helpers";

/*
 * UI Update 13: the Our Team Associate Partners portrait grid (REDESIGNED.teamPartners).
 *   Desktop (1024px and wider) with a mouse: 4 + 4 + 3 sharp 3:4 light-grey cards; the country and
 *   name appear on hover or keyboard focus; one red circle follows the pointer inside the grid only.
 *   Tablets (three columns), phones (two columns) and touch screens: the name is always shown, no
 *   circle, no hover reveal. Reduced motion: no circle. Without JavaScript: names shown.
 */
const AREA = "[data-partner-grid]";
const CARD = `${AREA} ol > li`;
const CIRCLE = "[data-partner-cursor]";
const RED = "rgb(215, 25, 32)";
const OFFSET = { x: 14, y: -10 }; // the circle's centre from the pointer (PartnerGrid.tsx)
const isDesktop = (page: Page) => page.viewportSize()!.width >= 1024;

async function openTeam(page: Page) {
  await page.goto("/team/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(AREA).scrollIntoViewIfNeeded();
}

/** Each card's box, and the grid's columns and rows. */
const layout = (page: Page) =>
  page.locator(AREA).evaluate((area) => {
    const boxes = [...area.querySelectorAll("ol > li")].map((li) => li.getBoundingClientRect());
    const lefts = [...new Set(boxes.map((b) => Math.round(b.left)))];
    const tops = [...new Set(boxes.map((b) => Math.round(b.top)))];
    const ol = area.querySelector("ol")!;
    const wrap = area.parentElement!; // the .wrap container
    const ws = getComputedStyle(wrap);
    const wr = wrap.getBoundingClientRect();
    return {
      columns: lefts.length,
      perRow: tops.map((t) => boxes.filter((b) => Math.round(b.top) === t).length),
      sizes: [...new Set(boxes.map((b) => `${Math.round(b.width)}x${Math.round(b.height)}`))],
      ratio: boxes[0]!.width / boxes[0]!.height,
      gap: getComputedStyle(ol).columnGap,
      radius: getComputedStyle(area.querySelector("li")!).borderRadius,
      left: Math.round(area.getBoundingClientRect().left - (wr.left + parseFloat(ws.paddingLeft))),
      right: Math.round(wr.right - parseFloat(ws.paddingRight) - area.getBoundingClientRect().right),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });

const cardLook = (page: Page, n: number) =>
  page.locator(CARD).nth(n).evaluate((li) => {
    const info = li.querySelector<HTMLElement>(":scope > span:nth-child(2)")!;
    const r = li.getBoundingClientRect();
    const place = info.children.length > 1 ? getComputedStyle(info.children[0]!) : null;
    return {
      box: `${Math.round(r.width)}x${Math.round(r.height)}`,
      background: getComputedStyle(li).backgroundColor,
      opacity: getComputedStyle(info).opacity,
      shift: getComputedStyle(info).translate,
      place: place?.display ?? "none",
    };
  });

const circleLook = (page: Page) =>
  page.locator(CIRCLE).evaluate((c) => {
    const cs = getComputedStyle(c);
    const r = c.getBoundingClientRect();
    return { opacity: cs.opacity, x: r.left + r.width / 2, y: r.top + r.height / 2, size: `${Math.round(r.width)}x${Math.round(r.height)}` };
  });

test.describe("UI Update 13: Associate Partners grid layout and content", () => {
  test("4 + 4 + 3 on desktop, three columns on tablets, two on phones; equal 3:4 sharp cards in the container", async ({ page }) => {
    const problems = watchPage(page);
    await openTeam(page);
    const width = page.viewportSize()!.width;
    const l = await layout(page);
    const expected = width >= 1024 ? { columns: 4, perRow: [4, 4, 3] } : width > 760 ? { columns: 3, perRow: [3, 3, 3, 2] } : { columns: 2, perRow: [2, 2, 2, 2, 2, 1] };
    expect(l).toMatchObject({ ...expected, gap: "4px", radius: "0px", left: 0, right: 0 });
    expect(l.overflow).toBeLessThanOrEqual(0);
    expect(l.sizes).toHaveLength(1); // every card the same size
    expect(Math.abs(l.ratio - 3 / 4)).toBeLessThan(0.01);
    expect(problems).toEqual([]);
  });

  test("every width from 1440 to 320px: the right columns, no overflow", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the widths are set by this test; once is enough");
    await openTeam(page);
    for (const [width, columns] of [[1440, 4], [1280, 4], [1024, 4], [1023, 3], [768, 3], [761, 3], [760, 2], [430, 2], [390, 2], [375, 2], [360, 2], [320, 2]] as const) {
      await page.setViewportSize({ width, height: 900 });
      const l = await layout(page);
      expect(l.columns, `${width}px`).toBe(columns);
      expect(l.sizes, `${width}px`).toHaveLength(1);
      expect(l.overflow, `${width}px`).toBeLessThanOrEqual(0);
    }
  });

  test("the eleven approved partners in order: the approved text for screen readers, country over name on screen", async ({ page }) => {
    await openTeam(page);
    const cards = page.locator(CARD);
    await expect(cards).toHaveCount(TEAM_PARTNERS.partners.length);
    for (const [k, p] of TEAM_PARTNERS.partners.entries()) {
      const card = cards.nth(k);
      await expect(card.locator("> span").first()).toHaveAttribute("data-source", String(p.source));
      expect(await card.locator("> span").first().textContent()).toBe(p.text);
      const { name, place } = splitPartner(p.text);
      const shown = card.locator("> span:nth-child(2) > span");
      expect(await shown.allTextContents()).toEqual(place ? [place, name] : [name]);
      await expect(card.locator("> span:nth-child(2)")).toHaveAttribute("aria-hidden", "true");
      // Until the photographs come the card holds nothing else: no inner placeholder box, no image.
      await expect(card.locator("> *")).toHaveCount(2);
      await expect(card.locator("img")).toHaveCount(0);
    }
    // Only the approved text reaches assistive technology.
    const names = await cards.evaluateAll((els) => els.map((e) => e.textContent));
    expect(names.every((t, k) => t!.startsWith(TEAM_PARTNERS.partners[k]!.text))).toBe(true);
  });

  test("UI Update 13c: the closing paragraph below the grid runs the full container width", async ({ page }) => {
    await openTeam(page);
    const widths = await page.locator(AREA).evaluate((area) => {
      const p = area.nextElementSibling as HTMLElement;
      return { paragraph: Math.round(p.getBoundingClientRect().width), grid: Math.round(area.getBoundingClientRect().width), max: getComputedStyle(p).maxWidth };
    });
    expect(widths.max).toBe("none");
    expect(widths.paragraph).toBe(widths.grid);
  });

  test("no accessibility violations in the section", async ({ page }) => {
    await openTeam(page);
    if (isDesktop(page)) {
      await page.locator(CARD).nth(1).hover(); // with a card's details shown too
      // Checked once the details have finished fading in (0.25s), not halfway through the fade.
      await expect.poll(() => cardLook(page, 1)).toMatchObject({ background: "rgb(229, 229, 229)", opacity: "1", shift: "0px" });
    }
    const result = await new AxeBuilder({ page }).include('main[data-page="team"] > section:nth-of-type(3)').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});

test.describe("UI Update 13: desktop hover and keyboard reveal", () => {
  test.beforeEach(({ page }) => test.skip(!isDesktop(page), "desktop only (1024px and wider, with a mouse)"));

  test("details hidden until hover (without fading out on load); only the hovered card shows them, a little darker, same size; back on leave", async ({ page }) => {
    await page.goto("/team/");
    // Once the desktop mode starts, the details are already hidden: they do not fade out on load.
    await page.locator(`${AREA}[class*="interactive"]`).waitFor();
    expect((await cardLook(page, 1)).opacity).toBe("0");
    await openTeam(page);
    const before = await cardLook(page, 1);
    expect(before).toMatchObject({ background: "rgb(240, 240, 240)", opacity: "0", shift: "0px 8px", place: "block" });
    await page.locator(CARD).nth(1).hover();
    await expect.poll(() => cardLook(page, 1)).toMatchObject({ box: before.box, background: "rgb(229, 229, 229)", opacity: "1", shift: "0px" });
    for (const other of [0, 2, 10]) expect((await cardLook(page, other)).opacity).toBe("0");
    // The details sit in the top part of the card, above the photo layer, and are not cut off.
    const fits = await page.locator(CARD).nth(1).evaluate((li) => {
      const info = li.children[1]!.getBoundingClientRect();
      const card = li.getBoundingClientRect();
      return info.top >= card.top && info.bottom <= card.top + card.height / 2 && getComputedStyle(li.children[1]!).zIndex === "1";
    });
    expect(fits).toBe(true);
    await page.mouse.move(5, 5);
    await expect.poll(() => cardLook(page, 1)).toMatchObject({ box: before.box, background: "rgb(240, 240, 240)", opacity: "0" });
  });

  test("keyboard focus shows the same details with a visible focus ring", async ({ page }) => {
    await openTeam(page);
    await page.keyboard.press("Shift");
    const card = page.locator(CARD).nth(4);
    await card.focus();
    expect(await card.evaluate((e) => e.matches(":focus-visible"))).toBe(true);
    await expect.poll(() => cardLook(page, 4)).toMatchObject({ opacity: "1", background: "rgb(229, 229, 229)" });
    const ring = await card.evaluate((e) => getComputedStyle(e));
    expect(`${ring.outlineStyle} ${ring.outlineWidth} ${ring.outlineColor}`).toBe("solid 2px rgb(17, 17, 17)");
    // Tab moves to the next partner.
    await page.keyboard.press("Tab");
    await expect(page.locator(CARD).nth(5)).toBeFocused();
    await expect.poll(() => cardLook(page, 4)).toMatchObject({ opacity: "0" });
  });
});

test.describe("UI Update 13: the red circle", () => {
  test.beforeEach(({ page }) => test.skip(!isDesktop(page), "desktop only (1024px and wider, with a mouse)"));

  test("appears inside the grid only, follows the pointer, and hides when it leaves", async ({ page }) => {
    const problems = watchPage(page);
    await openTeam(page);
    await expect(page.locator(CIRCLE)).toHaveCount(1); // one circle for the whole grid
    const circle = page.locator(CIRCLE);
    expect(await circle.evaluate((c) => ({ ...Object.fromEntries(["pointerEvents", "backgroundColor", "borderRadius", "mixBlendMode"].map((k) => [k, getComputedStyle(c)[k as "color"]])), hidden: c.getAttribute("aria-hidden") }))).toEqual({
      pointerEvents: "none",
      backgroundColor: RED,
      borderRadius: "50%",
      mixBlendMode: "multiply", // see-through: the name and photo under it stay visible, tinted red
      hidden: "true",
    });
    await page.mouse.move(5, 5);
    expect((await circleLook(page)).opacity).toBe("0");
    await page.locator(CARD).nth(5).scrollIntoViewIfNeeded();
    const box = (await page.locator(CARD).nth(5).boundingBox())!;
    for (const [fx, fy] of [[0.3, 0.5], [0.7, 0.8], [0.5, 0.3]] as const) {
      const x = box.x + box.width * fx;
      const y = box.y + box.height * fy;
      await page.mouse.move(x, y, { steps: 4 });
      await expect.poll(() => circleLook(page)).toMatchObject({ opacity: "1", size: "48x48" });
      const c = await circleLook(page);
      expect(Math.abs(c.x - (x + OFFSET.x))).toBeLessThan(1.5);
      expect(Math.abs(c.y - (y + OFFSET.y))).toBeLessThan(1.5);
      // It never takes the pointer: what is under it is the card.
      expect(await page.evaluate(([px, py]) => document.elementFromPoint(px!, py!)?.closest("li")?.querySelector("span")?.dataset.source, [x + OFFSET.x, y + OFFSET.y])).toBe(String(TEAM_PARTNERS.partners[5]!.source));
    }
    // Out over the section title and the header: gone.
    const title = (await page.locator('main[data-page="team"] > section:nth-of-type(3) h2').boundingBox())!;
    await page.mouse.move(title.x + 10, title.y + 10, { steps: 4 });
    await expect.poll(async () => (await circleLook(page)).opacity).toBe("0");
    // Never drawn outside the grid (it is clipped to it), and the normal pointer is kept everywhere.
    expect(await page.locator(AREA).evaluate((a) => getComputedStyle(a).overflow)).toBe("clip");
    expect(await page.evaluate(() => [getComputedStyle(document.body).cursor, getComputedStyle(document.querySelector("[data-partner-grid] li")!).cursor])).toEqual(["auto", "auto"]);
    expect(problems).toEqual([]);
  });

  test("hides when the page scrolls the grid away, and is gone after navigating to another page", async ({ page }) => {
    await openTeam(page);
    await page.locator(CARD).nth(0).scrollIntoViewIfNeeded();
    const box = (await page.locator(CARD).nth(0).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
    await expect.poll(async () => (await circleLook(page)).opacity).toBe("1");
    await page.mouse.wheel(0, 3000);
    await expect.poll(async () => (await circleLook(page)).opacity).toBe("0");
    // Client-side navigation from the header: no circle anywhere else on the site.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('body > header nav a[href="/contact/"]').click();
    await expect(page).toHaveURL(/\/contact\/$/);
    await expect(page.locator(CIRCLE)).toHaveCount(0);
    for (const path of ["/", "/services/", "/contact/"]) {
      await page.goto(path);
      await expect(page.locator(CIRCLE)).toHaveCount(0);
      expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).toBe("auto");
    }
  });
});

test.describe("UI Update 13: touch screens, reduced motion and no JavaScript", () => {
  const openWith = async (browser: Browser, options: Parameters<Browser["newContext"]>[0]) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
    const page = await context.newPage();
    await openTeam(page);
    return { context, page };
  };
  const simple = async (page: Page) => {
    for (const n of [0, 6, 10]) expect(await cardLook(page, n)).toMatchObject({ opacity: "1", place: "none", background: "rgb(240, 240, 240)" });
    await expect(page.locator(CIRCLE)).toHaveCount(0);
    await expect(page.locator(`${CARD}[tabindex]`)).toHaveCount(0);
  };

  test("phones and tablets: names always shown, no circle, no hover reveal, nothing extra to focus", async ({ page }) => {
    test.skip(isDesktop(page), "the 768, 390 and 360 projects");
    await openTeam(page);
    await simple(page);
    await page.locator(CARD).nth(0).tap({ force: true }).catch(() => page.locator(CARD).nth(0).click());
    await simple(page);
  });

  test("a wide touch screen (no mouse) gets the simple cards too", async ({ browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "once is enough");
    const { context, page } = await openWith(browser, { isMobile: true, hasTouch: true });
    await simple(page);
    await context.close();
  });

  test("reduced motion: no circle; hover still shows the details", async ({ browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "once is enough");
    const { context, page } = await openWith(browser, { reducedMotion: "reduce" });
    await expect(page.locator(CIRCLE)).toHaveCount(0);
    await page.locator(CARD).nth(2).hover();
    await expect.poll(() => cardLook(page, 2)).toMatchObject({ opacity: "1" });
    await context.close();
  });

  test("without JavaScript every name is shown", async ({ browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "once is enough");
    const { context, page } = await openWith(browser, { javaScriptEnabled: false });
    await simple(page);
    await context.close();
  });
});
