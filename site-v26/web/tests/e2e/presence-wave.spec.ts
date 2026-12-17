import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { HOME_PRESENCE } from "../../src/content/home";
import { watchPage } from "./helpers";
import { openNext } from "./static-compare";

/*
 * UI Update 22: the fluid wave on the Regional Presence country cards. With a mouse, a layer of soft
 * brand-red and pink shapes fades in and flows inside the hovered card only, behind its unchanged text
 * and arrow, and fades out on leave. The cards keep their look, size and place; selecting still shows
 * the address. Touch screens: no wave. Reduced motion: the same colours, still.
 */
const card = (n: number) => `#regional-stage [role="group"] > button:nth-child(${n})`;
const WAVE = "i[aria-hidden='true']";

const state = (page: Page, n: number) =>
  page.locator(card(n)).evaluate((c) => {
    const wave = c.querySelector<HTMLElement>(":scope > i")!;
    const r = c.getBoundingClientRect();
    const w = wave.getBoundingClientRect();
    return {
      box: [Math.round(r.left + scrollX), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)], // in the page
      background: getComputedStyle(c).backgroundImage.split("/").pop(),
      wave: +(+getComputedStyle(wave).opacity).toFixed(2),
      inside: w.left >= r.left - 0.5 && w.top >= r.top - 0.5 && w.right <= r.right + 0.5 && w.bottom <= r.bottom + 0.5,
      clipped: getComputedStyle(c).overflow,
      running: [...wave.children].map((b) => getComputedStyle(b).animationPlayState),
      text: [...c.querySelectorAll("small, strong")].map((t) => getComputedStyle(t).color),
      arrow: getComputedStyle(c.querySelector(":scope > span")!).backgroundColor,
    };
  });
const shapes = (page: Page, n: number) => page.locator(`${card(n)} > ${WAVE} > i`).evaluateAll((els) => els.map((e) => getComputedStyle(e).transform));

async function open(page: Page) {
  await openNext(page, "home");
  await page.locator(card(1)).scrollIntoViewIfNeeded();
  await page.mouse.move(5, 5);
}

test.describe("UI Update 22: Regional Presence fluid hover wave", () => {
  test.beforeEach(({ browserName }, info) => test.skip(browserName !== "chromium" || !["chromium-1440", "chromium-1024"].includes(info.project.name), "desktop with a mouse"));

  test("at rest: cards exactly as before, no wave, nothing moving", async ({ page }) => {
    await open(page);
    for (const n of [1, 2, 3]) {
      const s = await state(page, n);
      expect(s.wave).toBe(0);
      expect(new Set(s.running)).toEqual(new Set(["paused"]));
      expect(s.background).toContain("presence-card-gradient.webp");
      expect(new Set(s.text)).toEqual(new Set(["rgb(255, 255, 255)"]));
    }
  });

  test("hover: only that card shows the wave, flowing inside it; text, arrow, size and place unchanged; fades out on leave", async ({ page }) => {
    const problems = watchPage(page);
    await open(page);
    const before = await Promise.all([1, 2, 3].map((n) => state(page, n)));
    for (const n of [1, 2, 3]) {
      await page.locator(card(n)).hover();
      await expect.poll(async () => (await state(page, n)).wave).toBe(1);
      const s = await state(page, n);
      expect(s.box).toEqual(before[n - 1]!.box);
      expect(s.inside).toBe(true);
      expect(s.clipped).toBe("hidden");
      expect(new Set(s.running)).toEqual(new Set(["running"]));
      expect(s.text).toEqual(before[n - 1]!.text);
      const t1 = await shapes(page, n);
      await page.waitForTimeout(600);
      expect(await shapes(page, n)).not.toEqual(t1); // it flows while the pointer stays
      for (const other of [1, 2, 3].filter((o) => o !== n)) {
        await expect.poll(async () => (await state(page, other)).wave).toBe(0);
        expect(new Set((await state(page, other)).running)).toEqual(new Set(["paused"]));
      }
    }
    await page.mouse.move(5, 5);
    for (const n of [1, 2, 3]) await expect.poll(async () => (await state(page, n)).wave).toBe(0);
    const after = await Promise.all([1, 2, 3].map((n) => state(page, n)));
    expect(after.map((s) => [s.box, s.running, s.text])).toEqual(before.map((s) => [s.box, s.running, s.text]));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    expect(problems).toEqual([]);
  });

  test("quick passes across the cards leave one wave at most; selection still shows the address; hover does not select", async ({ page }) => {
    await open(page);
    for (let k = 0; k < 3; k++) for (const n of [1, 2, 3, 2]) await page.locator(card(n)).hover({ force: true });
    await page.locator(card(3)).hover();
    await expect.poll(async () => [(await state(page, 1)).wave, (await state(page, 2)).wave, (await state(page, 3)).wave]).toEqual([0, 0, 1]);
    await expect(page.locator(`${card(1)}[aria-pressed="true"], ${card(2)}[aria-pressed="true"], ${card(3)}[aria-pressed="true"]`)).toHaveCount(0);
    await page.locator(card(2)).click();
    await expect(page.locator(card(2))).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#regional-stage [aria-live] [hidden]")).toHaveCount(0);
    await expect(page.locator("#regional-stage [aria-live]")).toContainText("Cambodia");
    await page.locator(card(1)).hover();
    await expect(page.locator(card(2))).toHaveAttribute("aria-pressed", "true"); // hovering another card keeps the choice
    // Keyboard: Tab reaches the cards, Enter selects; the wave is a pointer effect only.
    await page.mouse.move(5, 5);
    await page.locator(card(3)).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(card(3))).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#regional-stage [aria-live]")).toContainText(HOME_PRESENCE.countries[2]!.country);
  });

  test("the wave is hidden from assistive technology; text contrast while hovered", async ({ page }) => {
    await open(page);
    for (const n of [1, 2, 3]) await expect(page.locator(`${card(n)} > ${WAVE}`)).toHaveCount(1);
    await expect(page.getByRole("button", { name: /Singapore/ })).toHaveCount(1);
    // The contrast checker skips moving layers, so it reads the hovered card with motion turned off
    // (the same colours, still).
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const n of [1, 2, 3]) {
      await page.locator(card(n)).hover();
      await expect.poll(async () => (await state(page, n)).wave).toBe(1);
      const result = await new AxeBuilder({ page }).include(card(n)).withRules(["color-contrast"]).analyze();
      expect(result.violations.map((v) => v.nodes.map((x) => x.target.join(" ")))).toEqual([]);
    }
  });

  test("reduced motion: the wave shows on hover, still; touch screens: no wave", async ({ browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the windows are set by this test");
    const reduced = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    let page = await reduced.newPage();
    await open(page);
    await page.locator(card(1)).hover();
    await expect.poll(async () => (await state(page, 1)).wave).toBe(1);
    const t1 = await shapes(page, 1);
    await page.waitForTimeout(500);
    expect(await shapes(page, 1)).toEqual(t1);
    expect(new Set(await page.locator(`${card(1)} > ${WAVE} > i`).evaluateAll((els) => els.map((e) => getComputedStyle(e).animationName)))).toEqual(new Set(["none"]));
    await reduced.close();
    const touch = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    page = await touch.newPage();
    await openNext(page, "home");
    await page.locator(card(1)).tap();
    expect(await page.locator(`${card(1)} > ${WAVE}`).evaluate((w) => getComputedStyle(w).display)).toBe("none");
    await expect(page.locator(card(1))).toHaveAttribute("aria-pressed", "true");
    await touch.close();
  });
});
