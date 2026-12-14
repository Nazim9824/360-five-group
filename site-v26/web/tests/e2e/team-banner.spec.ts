import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { TEAM_HERO } from "../../src/content/team-page";
import { watchPage } from "./helpers";

/*
 * UI Update 02: the Our Team header is a banner with the red tile image (the file the owner
 * supplied, byte-for-byte the Contact Us banner image) and the page title in white. The three
 * paragraphs follow below it on the light background. No accent line, no rounded corners, no
 * animation. The image shows at every width and keeps its aspect ratio (cover, centred).
 * Replaces the static-site comparison of this header (see approved-changes.ts).
 */
const HEADER = 'main[data-page="team"] > section:first-of-type';
const BANNER = `${HEADER} > div:first-child`;
const BELOW = `${HEADER} > div:last-child`;
const WIDTHS = [1440, 1024, 768, 430, 390, 375, 360, 320];

async function read(page: Page) {
  return page.evaluate(
    ([header, banner, below]) => {
      const b = document.querySelector<HTMLElement>(banner)!;
      const h1 = b.querySelector("h1")!;
      const bs = getComputedStyle(b);
      const [br, hr] = [b.getBoundingClientRect(), h1.getBoundingClientRect()];
      const bl = document.querySelector<HTMLElement>(below)!;
      const section = document.querySelector<HTMLElement>(header)!;
      return {
        image: bs.backgroundImage,
        size: bs.backgroundSize,
        position: bs.backgroundPosition,
        repeat: bs.backgroundRepeat,
        radius: bs.borderRadius,
        animation: bs.animationName,
        transition: bs.transitionDuration,
        bannerHeight: br.height,
        bannerWidth: br.width,
        titleColour: getComputedStyle(h1).color,
        titleInside: hr.left >= br.left && hr.right <= br.right && hr.top >= br.top && hr.bottom <= br.bottom,
        // Every line of the title, glyphs included, lies inside the banner (which clips its overflow).
        titleClipped: (() => {
          const range = document.createRange();
          range.selectNodeContents(h1);
          return [...range.getClientRects()].some((l) => l.left < br.left || l.right > br.right || l.top < br.top || l.bottom > br.bottom);
        })(),
        paragraphsInBanner: b.querySelectorAll("p").length,
        paragraphs: [...bl.querySelectorAll("p")].map((p) => ({ text: p.textContent, source: p.getAttribute("data-source"), colour: getComputedStyle(p).color })),
        belowBackground: getComputedStyle(section).backgroundColor,
        belowTop: bl.getBoundingClientRect().top,
        bannerBottom: br.bottom,
        accent: section.querySelectorAll('[class*="accent"]').length,
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      };
    },
    [HEADER, BANNER, BELOW] as const,
  );
}

/** Lowest contrast of white text against the banner pixels behind the title (text made invisible). */
async function lowestContrast(page: Page) {
  await page.locator(`${BANNER} h1`).evaluate((h) => (h.style.color = "transparent"));
  const box = (await page.locator(`${BANNER} h1`).boundingBox())!;
  const shot = (await page.screenshot({ clip: box, fullPage: true })).toString("base64");
  await page.locator(`${BANNER} h1`).evaluate((h) => (h.style.color = ""));
  return page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = document.createElement("canvas");
    [c.width, c.height] = [img.width, img.height];
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const px = ctx.getImageData(0, 0, c.width, c.height).data;
    const lin = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    let worst = 21;
    for (let i = 0; i < px.length; i += 4) {
      const l = 0.2126 * lin(px[i]!) + 0.7152 * lin(px[i + 1]!) + 0.0722 * lin(px[i + 2]!);
      worst = Math.min(worst, 1.05 / (l + 0.05));
    }
    return Math.round(worst * 100) / 100;
  }, shot);
}

test.describe("Our Team banner (UI Update 02)", () => {
  test("the same banner image, white title and paragraphs below, at every width from 1440 to 320px", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the widths are set by this test; once is enough");
    const problems = watchPage(page);
    await page.goto("/team/");
    await page.evaluate(() => document.fonts.ready);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      const r = await read(page);
      const at = `${width}px`;
      expect(r.image, at).toContain("/assets/banners/contact-banner.webp"); // never hidden or replaced
      expect(r.size, at).toBe("auto, cover"); // shade layer, then the image: cover keeps the image's aspect ratio
      expect(r.position, at).toBe("0% 0%, 50% 50%");
      expect(r.repeat, at).toBe("repeat, no-repeat");
      expect(r.radius, at).toBe("0px");
      expect(r.animation, at).toBe("none");
      expect(r.transition, at).toBe("0s");
      expect(r.bannerWidth, at).toBe(width);
      expect(r.titleColour, at).toBe("rgb(255, 255, 255)");
      expect(r.titleInside, at).toBe(true);
      expect(r.titleClipped, at).toBe(false);
      expect(r.paragraphsInBanner, at).toBe(0);
      expect(r.paragraphs.map((p) => ({ text: p.text, source: p.source })), at).toEqual(TEAM_HERO.paragraphs.map((p) => ({ text: p.text, source: String(p.source) })));
      expect(r.belowTop, at).toBeGreaterThanOrEqual(r.bannerBottom);
      expect(r.belowBackground, at).toBe("rgb(251, 250, 247)");
      expect(r.accent, at).toBe(0);
      expect(r.overflow, at).toBeLessThanOrEqual(0);
      // Large text (WCAG 1.4.3): at least 3:1 against every pixel behind the title.
      expect(await lowestContrast(page), at).toBeGreaterThanOrEqual(3);
    }
    // Banner height follows the screen width (padding scales); the title is the only content.
    await page.setViewportSize({ width: 1440, height: 900 });
    const desktop = (await read(page)).bannerHeight;
    await page.setViewportSize({ width: 768, height: 900 });
    expect((await read(page)).bannerHeight).toBeLessThan(desktop);
    expect(problems).toEqual([]);
  });

  test("no accessibility violations in the header", async ({ page }) => {
    await page.goto("/team/");
    const result = await new AxeBuilder({ page }).include(HEADER).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    await expect(page.locator("h1")).toHaveText(TEAM_HERO.title.text);
    await expect(page.locator("h1")).toHaveAttribute("data-source", String(TEAM_HERO.title.source));
  });
});
