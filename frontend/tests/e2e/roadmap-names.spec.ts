import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { HOME_PRESENCE } from "../../src/data/home";
import { watchPage } from "./helpers";

/*
 * UI Update 23: the homepage Expansion Roadmap (REDESIGNED.homeRoadmap). The six country names in
 * three rows (the second row offset), each after a red square, alternating near-black and red, with
 * decorative pink squares on the right. On desktop (1024px and wider, with a mouse) the names appear
 * one by one with the scroll and go back the same way; the squares never move. Smaller screens,
 * touch, reduced motion and no JavaScript show every name at once.
 */
const LIST = () => `ul[aria-label="${HOME_PRESENCE.roadmap.label}"]`;
const RED = "rgb(215, 25, 32)";
const INK = "rgb(17, 17, 17)";

/** Opacity of each name, and the place of each red square, at the current scroll. */
const read = (page: Page) =>
  page.locator(LIST()).evaluate((ul) =>
    [...ul.querySelectorAll("li")].map((li) => {
      const [dot, name] = [...li.children] as HTMLElement[];
      const r = dot!.getBoundingClientRect();
      return { opacity: Number(getComputedStyle(name!).opacity), dot: [Math.round(r.left), Math.round(r.top + window.scrollY)] };
    }),
  );

/** Scrolls so the list's top is at the given share of the window height. */
const scrollListTo = (page: Page, share: number) =>
  page.locator(LIST()).evaluate((ul, s) => {
    window.scrollTo({ top: ul.getBoundingClientRect().top + window.scrollY - window.innerHeight * s, behavior: "instant" }); // the site scrolls smoothly
  }, share).then(() => page.waitForTimeout(150)); // the scroll timeline updates on the next frames

test.describe("Expansion Roadmap typography (UI Update 23)", () => {
  test("approved names in three rows, alternating colours, red squares, decorative pixels, nothing to click", async ({ page }) => {
    const problems = watchPage(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const items = page.locator(`${LIST()} > li`);
    await expect(items).toHaveText([...HOME_PRESENCE.roadmap.countries]);
    const facts = await items.evaluateAll((lis) =>
      lis.map((li) => {
        const [dot, name] = [...li.children] as HTMLElement[];
        const d = dot!.getBoundingClientRect();
        const n = name!.getBoundingClientRect();
        return { row: li.getAttribute("data-row"), dotHidden: dot!.getAttribute("aria-hidden"), dot: [d.width, d.height], dotColor: getComputedStyle(dot!).backgroundColor,
          color: getComputedStyle(name!).color, font: getComputedStyle(name!).fontFamily, left: n.left, top: n.top, dotBefore: d.right <= n.left };
      }),
    );
    for (const [i, f] of facts.entries()) {
      expect(f.row).toBe(String(Math.floor(i / 2) + 1));
      expect(f.dotHidden).toBe("true");
      expect(f.dot[0]).toBe(f.dot[1]); // square
      expect(f.dotColor).toBe(RED);
      expect(f.color).toBe(i % 2 ? RED : INK);
      expect(f.dotBefore).toBe(true);
    }
    const width = page.viewportSize()!.width;
    if (width > 760) {
      // Two names a row; the second row starts further right than the first and third.
      for (const r of [0, 2, 4]) expect(Math.abs(facts[r]!.top - facts[r + 1]!.top)).toBeLessThan(2);
      expect(facts[2]!.left).toBeGreaterThan(facts[0]!.left + 20);
      expect(Math.abs(facts[4]!.left - facts[0]!.left)).toBeLessThan(2);
      expect(facts[2]!.top).toBeGreaterThan(facts[0]!.top);
      expect(facts[4]!.top).toBeGreaterThan(facts[2]!.top);
    } else {
      for (let i = 1; i < 6; i++) expect(facts[i]!.top).toBeGreaterThan(facts[i - 1]!.top); // one name a line
    }
    const pixels = page.locator(`${LIST()} + div`);
    await expect(pixels).toHaveAttribute("aria-hidden", "true");
    expect(await pixels.isVisible()).toBe(width > 900);
    const roadmap = page.locator(`${LIST()}`).locator("xpath=../..");
    await expect(roadmap.locator("a, button, [tabindex]")).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test("desktop: names appear one by one with the scroll and go back in reverse; squares never move", async ({ page }, info) => {
    test.skip(!["chromium-1440", "chromium-1024"].includes(info.project.name), "the scroll reveal is for desktop widths");
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const seen: number[][] = [];
    let dots: string | undefined;
    for (const share of [1.05, 0.95, 0.85, 0.75, 0.65, 0.55, 0.45, 0.3]) {
      await scrollListTo(page, share);
      const now = await read(page);
      seen.push(now.map((n) => n.opacity));
      const at = JSON.stringify(now.map((n) => n.dot));
      if (dots) expect(at).toBe(dots);
      dots = at;
    }
    expect(seen[0]!.every((o) => o === 0)).toBe(true); // squares shown, names not yet
    expect(seen.at(-1)!.every((o) => o === 1)).toBe(true); // all shown
    for (const step of seen) for (let i = 1; i < 6; i++) expect(step[i]!).toBeLessThanOrEqual(step[i - 1]!); // in order
    expect(seen.some((s) => s[0]! === 1 && s[5]! === 0)).toBe(true); // one by one, not all at once
    // Back up: the names go away again, last first.
    await scrollListTo(page, 0.75);
    const back = (await read(page)).map((n) => n.opacity);
    expect(back[0]!).toBeGreaterThan(back[5]!);
    await scrollListTo(page, 1.05);
    expect((await read(page)).every((n) => n.opacity === 0)).toBe(true);
  });

  test("tablet, phone, reduced motion and no JavaScript: every name shown at once", async ({ browser }, info) => {
    const width = Number(info.project.name.split("-")[1]);
    const cases: [string, Parameters<typeof browser.newPage>[0]][] = [["reduced motion", { reducedMotion: "reduce" }], ["no JavaScript", { javaScriptEnabled: false }]];
    if (width <= 1023) cases.push(["this width", {}]);
    for (const [why, options] of cases) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, ...options });
      await page.goto("/");
      // The reveal is CSS only, so without JavaScript a desktop still reveals the names with the scroll:
      // there they are checked once scrolled into view; everywhere else before the reveal would start.
      await scrollListTo(page, why === "no JavaScript" && width > 1023 ? 0.3 : 1.05);
      expect((await read(page)).map((n) => n.opacity), why).toEqual([1, 1, 1, 1, 1, 1]);
      await page.close();
    }
  });

  test("accessible, nothing clipped, no horizontal overflow", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const r = await new AxeBuilder({ page }).include(LIST()).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    const outside = await page.locator(`${LIST()} > li > span:last-child`).evaluateAll((els) =>
      els.filter((e) => e.getBoundingClientRect().right > document.documentElement.clientWidth).map((e) => e.textContent),
    );
    expect(outside).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
