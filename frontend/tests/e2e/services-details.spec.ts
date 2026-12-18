import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { SERVICES } from "../../src/data/services";
import { SERVICE_DETAILS } from "../../src/data/services-page";
import { watchPage } from "./helpers";

const section = "[data-services-carousel]";
const track = "[data-service-track]";
const cards = "[data-service-card]";
const active = `${cards}[data-active="true"]`;
const indicators = `${section} button[aria-controls]`;

async function centered(page: Page, key: string) {
  await expect(page.locator(active)).toHaveAttribute("id", key);
  await expect.poll(() => page.locator(`#${key}`).evaluate(card => {
    const r = card.getBoundingClientRect(), t = card.parentElement!.getBoundingClientRect();
    return Math.abs(r.left + r.width / 2 - t.left - t.width / 2);
  })).toBeLessThan(2);
  await expect(page.locator(`${indicators}[aria-controls="${key}"]`)).toHaveAttribute("aria-current", "true");
}

test("seven full original services, in order, with intact Word content and no decoration", async ({ page }) => {
  const problems = watchPage(page);
  await page.goto("/services/");
  await expect(page.locator('main[data-page="services"] > section')).toHaveCount(3);
  await expect(page.locator(`${section} h2`)).toHaveText("Services");
  expect(await page.locator(cards).evaluateAll(els => els.map(e => e.id))).toEqual(SERVICES.map(s => s.key));
  await expect(page.locator(indicators)).toHaveCount(7);
  for (const [i, service] of SERVICES.entries()) {
    const detail = SERVICE_DETAILS[i]!;
    const card = page.locator(`#${service.key}`);
    expect(await card.locator("h3").textContent()).toBe(service.name);
    await expect(card.locator("h3")).toHaveAttribute("data-source", String(service.source));
    expect(await card.locator("p").evaluateAll(els => els.map(e => [e.textContent, e.getAttribute("data-source")]))).toEqual([...detail.paragraphs, ...(detail.after ? [detail.after] : [])].map(p => [p.text, String(p.source)]));
    expect(await card.locator("li").evaluateAll(els => els.map(e => [e.textContent, e.getAttribute("data-source")]))).toEqual(detail.list.map(p => [p.text, String(p.source)]));
    await expect(card.locator("img, svg, button, a, [data-service-image]")).toHaveCount(0);
  }
  expect(problems).toEqual([]);
});

test("responsive snap geometry, full card content, black background, white active card and grey neighbors", async ({ page }) => {
  await page.goto("/services/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(indicators).nth(3).click();
  await centered(page, SERVICES[3].key);
  expect(await page.locator(section).evaluate(e => getComputedStyle(e).backgroundColor)).toBe("rgb(8, 8, 8)");
  await expect.poll(() => page.locator(active).evaluate(e => getComputedStyle(e).backgroundColor)).toBe("rgb(255, 255, 255)");
  const layout = await page.locator(cards).evaluateAll(els => els.map(e => {
    const r = e.getBoundingClientRect(), t = e.parentElement!.getBoundingClientRect();
    return { width:r.width, left:r.left-t.left, right:r.right-t.left, viewport:t.width, heightClipped:e.scrollHeight>e.clientHeight+1, widthClipped:e.scrollWidth>e.clientWidth+1, font:getComputedStyle(e).fontFamily, shadow:getComputedStyle(e).boxShadow };
  }));
  expect(layout.every(r => !r.heightClipped && !r.widthClipped && r.shadow === "none" && r.font.includes("Inter Display"))).toBe(true);
  expect(layout[2]!.right).toBeGreaterThan(0);
  expect(layout[2]!.left).toBeLessThan(0);
  expect(layout[4]!.left).toBeLessThan(layout[4]!.viewport);
  expect(layout[4]!.right).toBeGreaterThan(layout[4]!.viewport);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("pagination, keyboard and each direct URL activate exactly the correct card", async ({ page }) => {
  await page.goto("/services/");
  await page.locator(indicators).nth(4).click();
  await centered(page, SERVICES[4].key);
  await page.locator(track).focus();
  await page.keyboard.press("ArrowLeft");
  await centered(page, SERVICES[3].key);
  await page.keyboard.press("End");
  await centered(page, SERVICES[6].key);
  for (const service of SERVICES) {
    await page.goto(`/services/#${service.key}`);
    await centered(page, service.key);
    await expect(page.locator(`#${service.key} h3`)).toBeInViewport();
  }
});

test("desktop mouse drag moves continuously, snaps, and cursor hides on exit", async ({ page }, info) => {
  test.skip(info.project.name !== "chromium-1440", "desktop mouse check once");
  await page.goto("/services/");
  await page.locator(track).scrollIntoViewIfNeeded();
  const r = (await page.locator(track).boundingBox())!;
  const y = Math.max(125, r.y + 80);
  await page.mouse.move(r.x + r.width * .77, y);
  await expect(page.locator("[data-service-cursor]")).toHaveCSS("opacity", "1");
  await page.mouse.down();
  await page.mouse.move(r.x + r.width * .24, y, { steps:12 });
  expect(await page.locator(track).evaluate(e => e.scrollLeft)).toBeGreaterThan(300);
  await page.mouse.up();
  await centered(page, SERVICES[1].key);
  await page.mouse.move(10, 10);
  await expect(page.locator("[data-service-cursor]")).toHaveCSS("opacity", "0");
});

test("native touch scrolling and reduced motion, accessible controls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion:"reduce" });
  await page.goto("/services/");
  expect(await page.locator(track).evaluate(e => getComputedStyle(e).scrollSnapType)).toBe("x mandatory");
  await expect(page.locator("[data-service-cursor]")).toBeHidden();
  await page.locator(indicators).last().click();
  await centered(page, SERVICES[6].key);
  const result = await new AxeBuilder({ page }).include(section).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22a","wcag22aa"]).analyze();
  expect(result.violations.map(v => `${v.id}: ${v.help}`)).toEqual([]);
});
