import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { SERVICES } from "../../src/content/services";
import { SERVICE_DETAILS } from "../../src/content/services-page";
import { watchPage } from "./helpers";

/*
 * UI Update 18: the seven service sections of the Services page (REDESIGNED.servicesDetails).
 * Each has the text (heading, paragraphs, the service points as a plain bullet list, any closing
 * paragraph) beside a 4:3 picture frame, a light-grey placeholder
 * until the pictures are approved. The picture is on the right for services 1, 3, 5 and 7 and on
 * the left for 2, 4 and 6; at 900px and narrower the picture goes below the text. UI Update 19:
 * the headings show the service name only (no number) and there is no box around each service. These tests run
 * in their own windows, so they do not depend on the project.
 */
const M = 'main[data-page="services"]';
const WIDTHS = [1920, 1440, 1280, 1024, 901, 900, 768, 430, 390, 360, 320];

async function openAt(browser: Browser, width: number, height = 900) {
  const touch = width < 1024;
  const context = await browser.newContext({ viewport: { width, height }, ...(touch ? { hasTouch: true, isMobile: true } : {}) });
  const page = await context.newPage();
  await page.goto("/services/");
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
}

/** Where each service's picture is, against its text, and their sizes. */
const layout = (page: Page) =>
  page.evaluate(
    (keys) =>
      keys.map((key) => {
        const section = document.getElementById(key)!;
        const text = section.querySelector("h2")!.parentElement!.getBoundingClientRect();
        const frame = section.querySelector("[data-service-image]")!.getBoundingClientRect();
        const side = frame.top >= text.bottom - 1 ? "below" : frame.left < text.left ? "left" : "right";
        return { key, side, ratio: Math.round((frame.width / frame.height) * 100) / 100, textWidth: Math.round(text.width), frameWidth: Math.round(frame.width) };
      }),
    SERVICES.map((s) => s.key as string),
  );

test.describe("UI Update 18: alternating text-and-picture service panels", () => {
  test.beforeEach(({ browserName }, info) => test.skip(browserName !== "chromium" || info.project.name !== "chromium-1440", "runs its own windows once"));

  test("the seven services in their order, with their addresses, between the banner and the closing banner", async ({ browser }) => {
    const { context, page } = await openAt(browser, 1440);
    const problems = watchPage(page);
    const ids = await page.locator(`${M} > section`).evaluateAll((els) => els.map((e) => e.id || e.className.split(/\s+/)[0]));
    expect(ids.slice(1, 8)).toEqual(SERVICES.map((s) => s.key));
    expect(ids).toHaveLength(9);
    expect(problems).toEqual([]);
    await context.close();
  });

  test("approved content, unchanged and complete: heading, paragraphs, every service point, closing paragraph", async ({ browser }) => {
    const { context, page } = await openAt(browser, 1440);
    for (const [i, s] of SERVICES.entries()) {
      const d = SERVICE_DETAILS[i]!;
      const S = page.locator(`#${s.key}`);
      // UI Update 19: the service name only ("Market Entry & Business Expansion"), no "1." before it.
      expect(await S.locator("h2").textContent()).toBe(s.name);
      expect(s.heading).toBe(`${i + 1}. ${s.name}`); // the same words as the approved numbered heading
      await expect(S.locator("h2")).toHaveAttribute("data-source", String(s.source));
      const paras = [...d.paragraphs, ...(d.after ? [d.after] : [])];
      expect(await S.locator("h2 ~ p").evaluateAll((els) => els.map((e) => [e.textContent, e.getAttribute("data-source")]))).toEqual(paras.map((p) => [p.text, String(p.source)]));
      expect(await S.locator("ul > li").evaluateAll((els) => els.map((e) => [e.textContent, e.getAttribute("data-source")]))).toEqual(d.list.map((l) => [l.text, String(l.source)]));
      // The closing paragraph (Gateway to ASEAN) stays after the list.
      if (d.after) expect(await S.locator("ul + p").textContent()).toBe(d.after.text);
      // No service numbers on the points (no 01, 02 …), no lines between them, no extra buttons.
      const points = await S.locator("ul > li").evaluateAll((els) =>
        els.map((e) => ({ marker: getComputedStyle(e, "::before").content, line: getComputedStyle(e).borderBottomStyle, top: getComputedStyle(e).borderTopStyle })),
      );
      for (const p of points) expect(p).toEqual({ marker: '""', line: "none", top: "none" });
      expect(await S.locator("ul").evaluate((e) => getComputedStyle(e).borderTopStyle)).toBe("none");
      await expect(S.locator("a, button")).toHaveCount(0);
    }
    await context.close();
  });

  test("look: white page, no box around a service, text and picture lined up with the page container; small round red markers", async ({ browser }) => {
    const { context, page } = await openAt(browser, 1440);
    const look = await page.locator("#market-entry").evaluate((section) => {
      const panel = section.querySelector("h2")!.parentElement!.parentElement!;
      const li = section.querySelector("li")!;
      const before = getComputedStyle(li, "::before");
      const cs = getComputedStyle(panel);
      return {
        section: getComputedStyle(section).backgroundColor, panel: cs.backgroundColor, border: `${cs.borderTopWidth} ${cs.borderTopStyle} ${cs.borderTopColor}`, radius: cs.borderTopLeftRadius, shadow: cs.boxShadow,
        align: getComputedStyle(section.querySelector("h2")!.parentElement!).textAlign, marker: { w: before.width, h: before.height, radius: before.borderRadius, colour: before.backgroundColor },
        headingFont: getComputedStyle(section.querySelector("h2")!).fontFamily,
        edges: (() => { const p = panel.getBoundingClientRect(), w = panel.parentElement!.getBoundingClientRect(); return [Math.round(p.left - w.left), Math.round(p.right - w.right)]; })(),
        textEdge: Math.round(section.querySelector("h2")!.getBoundingClientRect().left - panel.getBoundingClientRect().left),
      };
    });
    expect(look).toMatchObject({ section: "rgb(255, 255, 255)", panel: "rgba(0, 0, 0, 0)", radius: "0px", shadow: "none", align: "start", edges: [0, 0], textEdge: 0 });
    expect(look.border).toMatch(/^0px none /);
    expect(look.marker).toEqual({ w: "6px", h: "6px", radius: "50%", colour: "rgb(215, 25, 32)" });
    expect(look.headingFont).toMatch(/^"Inter Display"/);
    await context.close();
  });

  test("every width: alternating sides on two columns, picture below the text from 900px; 4:3 frames; no overflow", async ({ browser }) => {
    for (const width of WIDTHS) {
      const { context, page } = await openAt(browser, width);
      const rows = await layout(page);
      const twoColumns = width > 900;
      rows.forEach((r, i) => {
        expect(r.side, `${width}px ${r.key}`).toBe(twoColumns ? (i % 2 === 0 ? "right" : "left") : "below");
        expect(r.ratio, `${width}px ${r.key}`).toBeCloseTo(4 / 3, 1);
        // Equal halves on two columns; one full-width column below that.
        expect(Math.abs(r.textWidth - r.frameWidth), `${width}px ${r.key}`).toBeLessThanOrEqual(1);
      });
      // Every picture frame the same size, lined up with each other.
      expect(new Set(rows.map((r) => r.frameWidth)).size).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${width}px`).toBeLessThanOrEqual(0);
      // Nothing cut off: each panel is as tall as its text needs.
      const clipped = await page.locator(`${M} > section[id]`).evaluateAll((els) => els.filter((s) => s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1).map((s) => s.id));
      expect(clipped, `${width}px`).toEqual([]);
      await context.close();
    }
  });

  test("picture placeholders: plain light grey, 8px corners, no image or text inside, hidden from screen readers", async ({ browser }) => {
    const { context, page } = await openAt(browser, 1440);
    const frames = page.locator(`${M} [data-service-image]`);
    await expect(frames).toHaveCount(7);
    const all = await frames.evaluateAll((els) =>
      els.map((e) => ({ kind: e.getAttribute("data-service-image"), hidden: e.getAttribute("aria-hidden"), colour: getComputedStyle(e).backgroundColor, image: getComputedStyle(e).backgroundImage, radius: getComputedStyle(e).borderRadius, inside: e.innerHTML })),
    );
    for (const f of all) expect(f).toEqual({ kind: "placeholder", hidden: "true", colour: "rgb(240, 240, 240)", image: "none", radius: "8px", inside: "" });
    await expect(page.locator(`${M} > section[id] img`)).toHaveCount(0);
    await context.close();
  });

  test("addresses: every service opens at its heading, below the header, on desktop and on a phone", async ({ browser }) => {
    for (const width of [1440, 390]) {
      const { context, page } = await openAt(browser, width, width === 390 ? 844 : 900);
      for (const s of SERVICES) {
        await page.goto(`/services/#${s.key}`);
        await expect
          .poll(() => page.locator(`#${s.key} h2`).evaluate((h) => { const r = h.getBoundingClientRect(); const header = document.querySelector("body > header")!.getBoundingClientRect().bottom; return r.top >= header && r.bottom <= window.innerHeight; }), { timeout: 10_000 })
          .toBe(true);
      }
      await context.close();
    }
  });

  for (const width of [1440, 390]) {
    test(`no accessibility violations in the service sections (${width}px)`, async ({ browser }) => {
      const { context, page } = await openAt(browser, width);
      const result = await new AxeBuilder({ page }).include(`${M} > section[id]`).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
      expect(result.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
      await context.close();
    });
  }
});
