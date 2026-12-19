import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { HOME_PRESENCE } from "../../src/data/home";

const LIST = () => `ul[aria-label="${HOME_PRESENCE.roadmap.label}"]`;
const CIRCLE = (n: number) => `${LIST()} > li:nth-child(${n})`;
const BUTTON = (n: number) => `${CIRCLE(n)} > button`;

test.describe("Expansion Roadmap country circles", () => {
  test("six approved names stay inside the outlined circles at each responsive layout", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const items = page.locator(`${LIST()} > li`);
    await expect(items).toHaveText([...HOME_PRESENCE.roadmap.countries]);
    await expect(page.locator(LIST())).toHaveAttribute("aria-label", HOME_PRESENCE.roadmap.label);
    await expect(page.locator(`${LIST()} + div`)).toHaveCount(0);

    const geometry = await items.evaluateAll((nodes) => nodes.map((node) => {
      const rect = node.getBoundingClientRect();
      const button = node.querySelector("button")!;
      return {
        width: rect.width,
        height: rect.height,
        radius: getComputedStyle(node).borderRadius,
        outline: getComputedStyle(node).borderTopWidth,
        label: button.textContent?.trim(),
        pressed: button.getAttribute("aria-pressed"),
        textColor: getComputedStyle(button).color,
      };
    }));
    for (const [i, item] of geometry.entries()) {
      expect(Math.abs(item.width - item.height)).toBeLessThanOrEqual(1);
      expect(item.radius).toBe("50%");
      expect(item.outline).toBe("1px");
      expect(item.label).toBe(HOME_PRESENCE.roadmap.countries[i]);
      expect(item.pressed).toBe("false");
      expect(item.textColor).toBe("rgb(255, 255, 255)");
    }

    const width = page.viewportSize()!.width;
    const tops = geometry.map((_, i) => page.locator(CIRCLE(i + 1)).evaluate((el) => Math.round(el.getBoundingClientRect().top)));
    if (width > 1023) {
      expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(1);
    } else if (width > 600) {
      expect(tops[0]).toBe(tops[1]);
      expect(tops[1]).toBe(tops[2]);
      expect(tops[3]).toBe(tops[4]);
      expect(tops[4]).toBe(tops[5]);
      expect(tops[3]).toBeGreaterThan(tops[2]!);
    } else {
      expect(tops[0]).toBe(tops[1]);
      expect(tops[2]).toBe(tops[3]);
      expect(tops[4]).toBe(tops[5]);
      expect(tops[2]).toBeGreaterThan(tops[1]!);
      expect(tops[4]).toBeGreaterThan(tops[3]!);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test("mouse hover fills only the hovered circle and smoothly clears on leave", async ({ page }, info) => {
    test.skip(info.project.name.includes("360") || info.project.name.includes("390") || info.project.name.includes("768"), "hover is verified on desktop widths");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const first = page.locator(CIRCLE(1));
    const second = page.locator(CIRCLE(2));
    const scale = (item: typeof first) => item.evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el, "::before").transform).m22);

    await first.scrollIntoViewIfNeeded();
    await page.locator("body").hover({ position: { x: 2, y: 2 } });
    await first.locator("button").hover();
    await expect.poll(() => scale(first)).toBeGreaterThan(0.98);
    expect(await scale(second)).toBeLessThan(0.02);
    await page.mouse.move(2, 2);
    await expect.poll(() => scale(first)).toBeLessThan(0.02);
  });

  test("touch toggles countries independently", async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    await page.goto("/");
    const first = page.locator(BUTTON(1));
    const second = page.locator(BUTTON(2));
    await page.tap(BUTTON(1));
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await page.tap(BUTTON(2));
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await expect(second).toHaveAttribute("aria-pressed", "true");
    await page.tap(BUTTON(1));
    await expect(first).toHaveAttribute("aria-pressed", "false");
    await expect(second).toHaveAttribute("aria-pressed", "true");
    await page.close();
  });

  test("keyboard focus reveals a circle and keyboard activation toggles it", async ({ page }) => {
    await page.goto("/");
    const button = page.locator(BUTTON(1));
    await button.focus();
    await expect(button).toBeFocused();
    expect(await button.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("solid");
    await page.keyboard.press("Space");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Space");
    await expect(button).toHaveAttribute("aria-pressed", "false");
  });

  test("respects reduced motion and remains accessible", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const reduced = await page.locator(CIRCLE(1)).evaluate((el) => getComputedStyle(el, "::before").transitionDuration);
    expect(reduced).toBe("0s");
    const results = await new AxeBuilder({ page }).include(LIST()).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
