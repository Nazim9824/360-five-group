import type { Page } from "@playwright/test";

export const ROUTES = [
  { path: "/", h1: "Your Gateway to Business Opportunities Across ASEAN & India", title: "360 Five Group | Home" },
  { path: "/services/", h1: "Comprehensive Business Solutions Across Borders", title: "360 Five Group | Services" },
  { path: "/team/", h1: "Experienced Professionals. Diverse Expertise. One Regional Network.", title: "360 Five Group | Our Team" },
  { path: "/contact/", h1: "Contact Us", title: "360 Five Group | Contact Us" },
] as const;

/**
 * UI Update 16: on desktop the footer is uncovered only by the last screen of scroll (the curtain
 * reveal: the page content covers it until then), so scroll to the end first, as a visitor does,
 * before using a footer link or button. Without the reveal this just scrolls to the footer.
 */
export async function revealFooter(page: Page) {
  await page.evaluate(async () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

/** Collects console errors, uncaught exceptions and failed or 4xx/5xx requests for a page. */
export function watchPage(page: Page, { allow404 = false } = {}) {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    if (allow404 && m.text().includes("404")) return;
    problems.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`uncaught: ${e.message}`));
  page.on("requestfailed", (r) => problems.push(`failed: ${r.url()} ${r.failure()?.errorText}`));
  page.on("response", (r) => {
    if (r.status() >= 400 && !(allow404 && r.status() === 404)) problems.push(`HTTP ${r.status()}: ${r.url()}`);
  });
  return problems;
}

/** Distance in px from the top of the viewport to an element (anchor landing position). */
export const topOf = (page: Page, selector: string) =>
  page.evaluate((s) => Math.round(document.querySelector(s)!.getBoundingClientRect().top), selector);

/** Fonts Chrome actually used to draw an element, with whether each is a web font. */
export async function renderedFonts(page: Page, selector: string) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("DOM.enable");
  await cdp.send("CSS.enable");
  const { root } = await cdp.send("DOM.getDocument");
  const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
  const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
  await cdp.detach();
  return fonts.map((f) => ({ name: f.postScriptName, webFont: f.isCustomFont }));
}

/**
 * Goes to a page with the header, as a visitor would: on phones the menu button opens the menu
 * first; Services is reached through the Services menu (its first link to /services/ that is
 * shown: the service cards on larger screens, the "Services" link in the phone menu).
 */
export async function navigateWithHeader(page: Page, path: string) {
  const toggle = page.locator('button[aria-controls="nav"]');
  if ((await toggle.isVisible()) && (await toggle.getAttribute("aria-expanded")) === "false") {
    await toggle.click();
    await page.waitForTimeout(300); // UI Update 09: the phone menu slides in over .18s
  }
  const nav = page.locator('nav[aria-label="Main navigation"]');
  if (path === "/services/") {
    await nav.locator("summary").click();
    await nav.locator('details a[href^="/services/"]').filter({ visible: true }).first().click();
  } else {
    await nav.locator(`> a[href="${path}"]`).click();
  }
}
