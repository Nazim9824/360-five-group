import { expect, test, type Page } from "@playwright/test";
import { HOME_HERO } from "../../src/content/home";
import { watchPage } from "./helpers";
import { differences, measure, openNext, openStatic, type Part } from "./static-compare";

/*
 * Homepage hero (Phase 06A), compared with the approved static hero (<section class="hx-hero">).
 * Both sites use the same element structure, so one selector finds the element on each.
 * Compared: computed styles (background photo, size and position, type, colours, spacing,
 * alignment, wrapping) and each element's position and size. At the five review widths, and
 * on each side of every breakpoint that reaches the hero, at several screen heights (the hero's
 * height follows the screen height).
 */
const S = "main > section:first-of-type";
const PARTS: Part[] = [
  { name: "hero", sel: S },
  { name: "hero inner", sel: `${S} > div` },
  { name: "company label", sel: `${S} > div > p:first-child` },
  { name: "title", sel: `${S} h1` },
  { name: "title highlight", sel: `${S} h1 > span` },
  { name: "introduction", sel: `${S} > div > p:nth-of-type(2)` },
  { name: "buttons", sel: `${S} > div > div` },
  { name: "Services button", sel: `${S} > div > div > a:first-child` },
  { name: "Services arrow", sel: `${S} > div > div > a:first-child svg` },
  { name: "Contact Us button", sel: `${S} > div > div > a:last-child` },
  { name: "Contact Us arrow", sel: `${S} > div > div > a:last-child svg` },
];

/** Number of text lines (title and introduction): wrapping must be the same. */
const lines = (page: Page, sel: string) =>
  page.locator(sel).evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
  });

async function compare(staticPage: Page, nextPage: Page, label: string) {
  const out = differences(await measure(staticPage, PARTS), await measure(nextPage, PARTS), label);
  for (const [name, sel] of [["title", `${S} h1`], ["introduction", `${S} > div > p:nth-of-type(2)`]] as const) {
    const a = await lines(staticPage, sel);
    const b = await lines(nextPage, sel);
    if (a !== b) out.push(`${label} · ${name}: ${a} lines on the static site vs ${b} migrated`);
  }
  return out;
}

test.describe("homepage hero matches the approved static site", () => {
  test("computed styles, positions, sizes and line breaks", async ({ page, browser }) => {
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "home");
    await openNext(page, "home");
    const mismatches = await compare(staticPage, page, `${page.viewportSize()!.width}px`);
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  test("just below, at and above each breakpoint, at several screen heights", async ({ page, browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the widths are set by this test; once is enough");
    test.setTimeout(180_000);
    const staticPage = await browser.newPage();
    await openStatic(staticPage, "home");
    await openNext(page, "home");
    const mismatches: string[] = [];
    // Page gutters change at 1080, 760, 430 and 370; the buttons stack at 430; 320 is the smallest phone.
    const sizes = [1920, 1081, 1080, 1079, 761, 760, 759, 431, 430, 429, 371, 370, 369, 320].map((width) => ({ width, height: 900 }));
    // Heights: the hero is between 520px and 820px tall, following the screen height.
    sizes.push({ width: 1440, height: 560 }, { width: 1440, height: 1200 }, { width: 390, height: 600 }, { width: 390, height: 1000 });
    for (const size of sizes) {
      await staticPage.setViewportSize(size);
      await page.setViewportSize(size);
      mismatches.push(...(await compare(staticPage, page, `${size.width}×${size.height}`)));
    }
    await staticPage.close();
    expect(mismatches).toEqual([]);
  });

  for (const mode of ["hover", "keyboard focus"] as const) {
    test(`buttons: ${mode} states`, async ({ page, browser }) => {
      const staticPage = await browser.newPage({ viewport: page.viewportSize() });
      await openStatic(staticPage, "home");
      await openNext(page, "home");
      const props =
        mode === "hover"
          ? ["color", "background-color", "border-top-color", "box-shadow"]
          : ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow"];
      const mismatches: string[] = [];
      for (const which of ["first-child", "last-child"]) {
        const read = async (p: Page) => {
          const el = p.locator(`${S} > div > div > a:${which}`);
          if (mode === "hover") await el.hover();
          else {
            await p.keyboard.press("Shift");
            await el.focus();
          }
          await p.waitForTimeout(250);
          return el.evaluate((n, list) => Object.fromEntries(list.map((k) => [k, getComputedStyle(n).getPropertyValue(k)])), props);
        };
        const a = await read(staticPage);
        const b = await read(page);
        for (const k of props) if (a[k] !== b[k]) mismatches.push(`${which} ${mode} · ${k}: static "${a[k]}" vs migrated "${b[k]}"`);
        await staticPage.mouse.move(0, 0);
        await page.mouse.move(0, 0);
      }
      await staticPage.close();
      expect(mismatches).toEqual([]);
    });
  }
});

test.describe("homepage hero: content and behaviour", () => {
  test("approved text, one page title, buttons lead to Services and Contact Us", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/");
    const hero = page.locator(S);
    await expect(hero.locator("p").first()).toHaveText(HOME_HERO.eyebrow);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(hero.locator("h1")).toHaveText(HOME_HERO.title.text + HOME_HERO.title.highlight);
    await expect(hero.locator("h1 > span")).toHaveText(HOME_HERO.title.highlight);
    await expect(hero.locator("p").nth(1)).toHaveText(HOME_HERO.lede.text);
    const links = hero.locator("a");
    await expect(links).toHaveCount(2);
    for (const [i, action] of HOME_HERO.actions.entries()) {
      await expect(links.nth(i)).toHaveText(action.label);
      await expect(links.nth(i)).toHaveAttribute("href", action.href);
      await expect(links.nth(i).locator("svg")).toHaveAttribute("aria-hidden", "true");
    }
    // The background photo is the approved file, served unchanged.
    const response = await page.request.get("/assets/hero/hero-red-curves.webp");
    expect(response.status()).toBe(200);
    for (const action of HOME_HERO.actions) {
      await page.goto("/");
      await hero.getByRole("link", { name: action.label }).click();
      await page.waitForURL((u) => u.pathname === action.href);
    }
    expect(problems).toEqual([]);
  });

  test("the photo covers the whole hero at every width (no gaps), and nothing overflows sideways", async ({ page }) => {
    await page.goto("/");
    const info = await page.locator(S).evaluate((el) => {
      const cs = getComputedStyle(el);
      return { size: cs.backgroundSize, repeat: cs.backgroundRepeat, image: cs.backgroundImage, color: cs.backgroundColor };
    });
    expect(info).toMatchObject({ size: "cover", repeat: "no-repeat", color: "rgb(157, 2, 5)" });
    expect(info.image).toContain("/assets/hero/hero-red-curves.webp");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("text on the photo keeps at least 4.5:1 contrast against the photo's brightest red", async ({ page }) => {
    // The static site chose #fafafa as "the softest white that keeps 4.5:1 on the brightest reds".
    await page.goto("/");
    const colours = await page.locator(S).evaluate((el) =>
      [...el.querySelectorAll("p, h1")].map((n) => getComputedStyle(n).color),
    );
    expect(colours).toEqual(["rgb(250, 250, 250)", "rgb(255, 255, 255)", "rgb(250, 250, 250)"]);
  });
});
