import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { HEADER, MEGA_MENU } from "../../src/content/navigation";
import { watchPage } from "./helpers";

/*
 * UI Update 09: the phone menu (760px and narrower) is a compact floating panel below the menu
 * button, with the owner's icons (REDESIGNED.phoneMenu in approved-changes.ts). The behaviour that
 * stays as on the static site (labels, Escape, links closing the menu, current page) is still
 * compared with the static site in shared-chrome.spec.ts; this file checks the new design.
 */

const TOGGLE = 'body > header button[aria-controls="nav"]';
const NAV = "#nav";
const PHONE_WIDTHS = [430, 390, 375, 360, 320];
const isPhone = (page: Page) => page.viewportSize()!.width <= 760;

/** The owner's icons, path data exactly as supplied (home-06, work, user-multiple-02, sms). */
const OWNER_ICONS: Record<string, string[]> = {
  Home: ["M3 11.9896V14.5C3 17.7998 3 19.4497 4.02513 20.4749", "M15 13.5C15 11.8431 13.6568 10.5 12 10.5"],
  Services: ["M9 21H15C17.8089 21 19.2134 21 20.2223 20.3259", "M16 7C16 5.11438 16 4.17157 15.4142 3.58579", "M6 11L6.65197 11.202"],
  "Our Team": ["M18.5 7C18.5 9.20914 16.7091 11 14.5 11", "M8 11C6.34315 11 5 9.65685 5 8", "M14.5 14C9.8125 14 7 16.5 7 19", "M4 19.9992H3.5"],
  "Contact Us": ["M17 20.5H7C4 20.5 2 19 2 15.5V8.5", "M17 9L13.87 11.5"],
};

async function open(page: Page) {
  await page.locator(TOGGLE).click();
  await expect(page.locator(TOGGLE)).toHaveAttribute("aria-expanded", "true");
  await page.waitForTimeout(250); // .18s fade and slide
}

/** Top-level rows of the panel: Home, Services (summary), Our Team, Contact Us. */
const rows = (page: Page) =>
  page.evaluate((nav) =>
    [...document.querySelectorAll<HTMLElement>(`${nav} > a, ${nav} > details > summary`)].map((row) => {
      const r = row.getBoundingClientRect();
      const icon = row.querySelector("svg");
      const ir = icon?.getBoundingClientRect();
      const cs = getComputedStyle(row);
      return {
        label: row.textContent!.trim(),
        href: row.getAttribute("href"),
        height: Math.round(r.height),
        left: Math.round(r.left),
        top: Math.round(r.top),
        iconSize: ir ? [Math.round(ir.width), Math.round(ir.height)] : null,
        iconLeftGap: ir ? Math.round(ir.left - r.left) : null,
        iconMiddleOffset: ir ? Math.round(ir.top + ir.height / 2 - (r.top + r.height / 2)) : null,
        iconStroke: icon ? getComputedStyle(icon).stroke : null,
        paths: icon ? [...icon.querySelectorAll("path")].map((p) => p.getAttribute("d")!) : [],
        color: cs.color,
        background: cs.backgroundColor,
        fontSize: cs.fontSize,
      };
    }),
  NAV);

test.describe("UI Update 09: floating phone menu", () => {
  test("closed: the header is unchanged and the panel is not shown", async ({ page }) => {
    test.skip(!isPhone(page), "the phone menu shows at 760px and below");
    await page.goto("/team/");
    await expect(page.locator(TOGGLE)).toHaveAttribute("aria-label", HEADER.openMenu);
    await expect(page.locator(NAV)).toBeHidden();
    await expect(page.getByRole("navigation", { name: HEADER.navLabel })).toHaveCount(0);
  });

  test("open: compact white panel below the menu button, right-aligned, at every phone width", async ({ page }) => {
    test.skip(page.viewportSize()!.width !== 390, "the widths are set by this test; once is enough");
    const problems = watchPage(page);
    await page.goto("/services/");
    for (const width of PHONE_WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(() => window.scrollTo(0, 0));
      const before = await page.evaluate(() => ({
        header: document.querySelector("body > header")!.getBoundingClientRect().height,
        main: document.getElementById("main")!.getBoundingClientRect().top,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      await open(page);
      const m = await page.evaluate(
        ([nav, toggle]) => {
          const panel = document.querySelector<HTMLElement>(nav!)!;
          const r = panel.getBoundingClientRect();
          const t = document.querySelector(toggle!)!.getBoundingClientRect();
          const header = document.querySelector("body > header")!.getBoundingClientRect();
          const cs = getComputedStyle(panel);
          return {
            header: header.height,
            main: document.getElementById("main")!.getBoundingClientRect().top,
            scrollWidth: document.documentElement.scrollWidth,
            gapBelowHeader: Math.round(r.top - header.bottom),
            rightEdgeVsButton: Math.round(r.right - t.right),
            left: Math.round(r.left),
            right: Math.round(window.innerWidth - r.right),
            width: Math.round(r.width),
            position: cs.position,
            background: cs.backgroundColor,
            radius: cs.borderTopLeftRadius,
            border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`,
            shadow: cs.boxShadow,
            backdrop: cs.backdropFilter,
            opacity: cs.opacity,
          };
        },
        [NAV, TOGGLE],
      );
      const label = `${width}px`;
      // No layout shift: the header keeps its height and the page does not move or widen.
      expect(m.header, label).toBe(before.header);
      expect(m.main, label).toBe(before.main);
      expect(m.scrollWidth, label).toBe(before.scrollWidth);
      // Floating panel anchored below the button, aligned with its right edge.
      expect(m.position, label).toBe("absolute");
      expect(m.gapBelowHeader, label).toBeGreaterThanOrEqual(6);
      expect(m.gapBelowHeader, label).toBeLessThanOrEqual(9);
      expect(m.rightEdgeVsButton, label).toBe(0);
      // 280px wide where it fits; on narrower phones it keeps the page margin on both sides.
      expect(m.width, label).toBe(Math.min(280, width - 2 * m.right));
      expect(m.left, label).toBeGreaterThanOrEqual(15);
      expect(m.right, label).toBeGreaterThanOrEqual(15);
      // Appearance: white surface, 18px corners, thin neutral border, soft shadow, no blur.
      expect(m, label).toMatchObject({ background: "rgb(255, 255, 255)", radius: "18px", border: "1px solid rgb(233, 233, 235)", backdrop: "none", opacity: "1" });
      expect(m.shadow, label).toContain("rgba(12, 12, 14, 0.09)");
      // Nothing dark or blurred is laid over the page.
      expect(await page.evaluate(() => [...document.body.children].filter((e) => getComputedStyle(e).position === "fixed" && e.getBoundingClientRect().width >= window.innerWidth).length)).toBe(0);
      await page.keyboard.press("Escape");
    }
    expect(problems).toEqual([]);
  });

  test("rows: the owner's icon beside each label, approved labels and addresses, current page highlighted", async ({ page }) => {
    test.skip(!isPhone(page), "the phone menu shows at 760px and below");
    for (const [path, current] of [["/", "Home"], ["/services/", "Services"], ["/team/", "Our Team"], ["/contact/", "Contact Us"]] as const) {
      await page.goto(path);
      await open(page);
      const list = await rows(page);
      expect(list.map((r) => [r.label, r.href])).toEqual([
        [HEADER.links.home, "/"],
        [HEADER.links.services, null],
        [HEADER.links.team, "/team/"],
        [HEADER.links.contact, "/contact/"],
      ]);
      for (const r of list) {
        expect(r.iconSize, r.label).toEqual([22, 22]);
        expect(r.iconLeftGap, r.label).toBe(12);
        expect(Math.abs(r.iconMiddleOffset!), r.label).toBeLessThanOrEqual(1);
        expect(r.iconStroke, r.label).toBe(r.color); // drawn in the text colour
        expect(r.paths.length, r.label).toBe(OWNER_ICONS[r.label]!.length);
        r.paths.forEach((d, i) => expect(d.startsWith(OWNER_ICONS[r.label]![i]!), `${r.label} path ${i}`).toBe(true));
        expect(r.height, r.label).toBeGreaterThanOrEqual(48);
        expect(r.color, r.label).toBe("rgb(29, 35, 42)"); // charcoal (--hx-ink)
        expect(r.fontSize, r.label).toBe("16px");
        // Light-grey rounded background for the current page only.
        expect(r.background, `${path} ${r.label}`).toBe(r.label === current ? "rgb(240, 240, 240)" : "rgba(0, 0, 0, 0)");
      }
      // Every row starts at the same place.
      expect(new Set(list.map((r) => r.left)).size).toBe(1);
      // The same 2px spacing between rows on every page (48px rows).
      expect(list.slice(1).map((r, i) => r.top - list[i]!.top - list[i]!.height), path).toEqual([2, 2, 2]);
    }
  });

  test("Services expands and collapses inside the panel, with all seven services", async ({ page }) => {
    test.skip(!isPhone(page), "the phone menu shows at 760px and below");
    await page.goto("/team/");
    await open(page);
    const summary = page.locator(`${NAV} summary`);
    const chevron = () => summary.evaluate((s) => getComputedStyle(s, "::after").transform);
    const closedChevron = await chevron();
    await summary.click();
    const services = page.locator(`${NAV} details a`);
    await expect(services).toHaveCount(7);
    for (const [i, service] of MEGA_MENU.services.entries()) {
      await expect(services.nth(i)).toHaveText(service.name);
      await expect(services.nth(i)).toHaveAttribute("href", `/services/#${service.key}`);
      await services.nth(i).scrollIntoViewIfNeeded();
      await expect(services.nth(i)).toBeVisible();
      expect((await services.nth(i).boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    // UI Update 14: no vertical guide line, and the service names start where the row icons start.
    const align = await page.evaluate(() => {
      const mega = document.querySelector("#nav summary")!.nextElementSibling!;
      const icon = document.querySelector("#nav summary svg")!.getBoundingClientRect().left;
      const names = [...document.querySelectorAll("#nav details a[data-service] > span:first-child")].map((n) => n.getBoundingClientRect().left - icon);
      return { line: getComputedStyle(mega).borderLeftStyle, names };
    });
    expect(align.line).toBe("none");
    for (const offset of align.names) expect(Math.abs(offset)).toBeLessThanOrEqual(1);
    await page.waitForTimeout(250);
    expect(await chevron()).not.toBe(closedChevron); // the chevron turns
    // Collapsing Services leaves the phone menu open.
    await summary.click();
    await expect(services.first()).toBeHidden();
    await expect(page.locator(TOGGLE)).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(NAV)).toBeVisible();
  });

  test("a tap outside the panel closes it; a tap inside does not", async ({ page }) => {
    test.skip(!isPhone(page), "the phone menu shows at 760px and below");
    await page.goto("/team/");
    await open(page);
    await page.locator(`${NAV} summary`).click(); // inside: stays open
    await expect(page.locator(TOGGLE)).toHaveAttribute("aria-expanded", "true");
    const { width, height } = page.viewportSize()!;
    await page.mouse.click(8, height - 8); // the page content behind the panel
    await expect(page.locator(TOGGLE)).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator(TOGGLE)).toHaveAttribute("aria-label", HEADER.openMenu);
    await expect(page.locator(NAV)).toBeHidden();
    // The button still opens and closes it.
    await open(page);
    await page.locator(TOGGLE).click();
    await expect(page.locator(NAV)).toBeHidden();
    expect(width).toBeLessThanOrEqual(760);
  });

  test("keyboard: Tab moves through the rows with a visible focus ring; Escape returns focus to the button", async ({ page }) => {
    test.skip(!isPhone(page), "the phone menu shows at 760px and below");
    await page.goto("/team/");
    await page.locator(TOGGLE).focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(TOGGLE)).toHaveAttribute("aria-expanded", "true");
    for (const label of [HEADER.links.home, HEADER.links.services, HEADER.links.team, HEADER.links.contact]) {
      await page.keyboard.press("Tab");
      const focused = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        return { text: el.textContent!.trim(), inPanel: !!el.closest("#nav"), outline: getComputedStyle(el).outlineStyle };
      });
      expect(focused).toEqual({ text: label, inPanel: true, outline: "solid" });
    }
    await page.keyboard.press("Escape");
    await expect(page.locator(TOGGLE)).toBeFocused();
    await expect(page.locator(NAV)).toBeHidden();
  });

  test("reduced motion: the panel appears without a transition", async ({ page }) => {
    test.skip(!isPhone(page), "the phone menu shows at 760px and below");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/team/");
    await page.locator(TOGGLE).click();
    const durations = await page.locator(NAV).evaluate((n) => getComputedStyle(n).transitionDuration.split(",").map((d) => parseFloat(d)));
    for (const d of durations) expect(d).toBeLessThanOrEqual(0.001);
    await expect(page.locator(NAV)).toHaveCSS("opacity", "1");
  });

  test("WCAG 2.2 A/AA automated rules with the panel and Services open", async ({ page }) => {
    test.skip(!isPhone(page), "the phone menu shows at 760px and below");
    await page.goto("/services/");
    await open(page);
    await page.locator(`${NAV} summary`).click();
    const results = await new AxeBuilder({ page }).include("body > header").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });

  test("tablet and desktop: the navigation is unchanged and shows no phone-menu icons", async ({ page }) => {
    test.skip(isPhone(page), "tablet and desktop widths");
    await page.goto("/team/");
    await expect(page.locator(TOGGLE)).toBeHidden();
    const icons = await page.locator(`${NAV} > a svg, ${NAV} summary svg`).evaluateAll((els) => els.map((e) => getComputedStyle(e).display));
    expect(icons).toEqual(["none", "none", "none", "none"]);
    await expect(page.locator(NAV)).toBeVisible();
  });
});
