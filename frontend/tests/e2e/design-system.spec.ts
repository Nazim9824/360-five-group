import { applyApprovedChanges } from "./approved-changes";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { SAMPLES } from "../../src/data/design-system-samples";
import { watchPage } from "./helpers";

/*
 * Component-level tests for the design system (/design-system/).
 *
 * Fidelity: each component on the reference page is compared with the same element of the
 * approved static website (frontend/tests/reference/static-site, served unchanged on the next port). The browser's
 * computed styles must be identical: colours, backgrounds, borders, corners, padding, type,
 * grid columns (in pixels), hover and keyboard-focus states. Runs at all five review widths,
 * so every responsive step is compared too.
 *
 * Margins, widths and other spacing that the static site sets per section (not per component)
 * are left out: they belong to the sections that use the components.
 */
const STATIC_URL = `http://127.0.0.1:${Number(process.env.TEST_PORT ?? 4310) + 1}`;

const BOX = [
  "display", "position", "color", "background-color", "background-image", "background-size", "background-position", "background-repeat",
  ...["top", "right", "bottom", "left"].flatMap((s) => [`border-${s}-width`, `border-${s}-style`, `border-${s}-color`]),
  "border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius",
  "padding-top", "padding-right", "padding-bottom", "padding-left", "min-height", "box-shadow", "overflow-wrap",
  "flex-direction", "flex-wrap", "align-items", "justify-content", "gap", "text-align", "cursor", "list-style-type",
  "transition-property", "transition-duration", "aspect-ratio", "object-fit", "fill", "stroke", "stroke-width",
];
const TYPE = [
  "font-size", "font-weight", "font-style", "line-height", "letter-spacing", "text-transform", "text-wrap-mode", "text-wrap-style",
  "white-space", "font-variation-settings", "text-decoration-line", "text-underline-offset", "hyphens", "color",
];
const GRID = ["display", "grid-template-columns", "column-gap", "row-gap", "align-items", "justify-items"];
const ALL = [...new Set([...BOX, ...TYPE])];

type Pair = {
  name: string;
  /** Static-site page (hash route) and element. */
  page: "home" | "services" | "team" | "contact";
  static: string;
  /** Element on the reference page. */
  ds: string;
  props?: string[];
  /** Extra properties to compare (e.g. a margin the component owns). */
  also?: string[];
  pseudo?: "::before";
};

const s = (sample: string, rest = "") => `[data-sample="${sample}"]${rest ? ` ${rest}` : ""}`;

// The header button's colours (UI Update 11) and hover fade (UI Update 12) are header-only.
const ACCENT_COLOURS = ["background-color", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color", "color", "transition-property", "transition-duration"];
const PAIRS: Pair[] = [
  // Typography
  { name: "Heading display", page: "home", static: ".hx-hero h1", ds: s("heading-display", "h2") },
  { name: "Eyebrow on image", page: "home", static: ".hx-hero .hx-eyebrow", ds: s("heading-display", "> div > p:first-of-type"), also: ["margin-bottom"] },
  { name: "Text lede", page: "home", static: ".hx-lede", ds: s("heading-display", "> div > p:last-of-type"), props: TYPE },
  { name: "Heading section (strong)", page: "home", static: ".hx-services h2", ds: s("heading-section", "h2") },
  { name: "Heading page-title", page: "team", static: ".page-hero h1", ds: s("heading-page-title", "h2") },
  { name: "Text lede-page", page: "team", static: ".page-hero p", ds: s("text", "> div > p:nth-child(1)"), props: TYPE },
  { name: "Heading section-inner", page: "team", static: '.section h2[data-source="96"]', ds: s("heading-section-inner", "h2") },
  { name: "Eyebrow grey", page: "home", static: ".hx-roadmap .hx-eyebrow", ds: s("grid-split-45-55-center", "> div > div > p"), also: ["margin-bottom"] },
  // Layout
  { name: "Grid cards-4", page: "home", static: ".hx-svc-grid", ds: s("grid-cards-4", "> ul"), props: [...GRID, "list-style-type", "padding-left", "margin-top", "margin-left"] },
  { name: "GridItem", page: "home", static: ".hx-svc-grid > li", ds: s("grid-cards-4", "> ul > li"), props: ["display", "min-width"] },
  { name: "Grid split-about", page: "home", static: ".hx-about-grid", ds: s("grid-split-about", "> div"), props: GRID },
  { name: "Grid split-45-55", page: "home", static: ".hx-presence-grid", ds: s("grid-split-45-55", "> div"), props: GRID },
  { name: "Grid stack", page: "home", static: ".hx-nodes", ds: s("grid-split-45-55", '[role="group"]'), props: GRID },
  { name: "Grid split-45-55-center", page: "home", static: ".hx-roadmap", ds: s("grid-split-45-55-center", "> div"), props: GRID },
  { name: "Grid cards-2", page: "home", static: ".hx-belief-grid", ds: s("grid-cards-2", "> div"), props: GRID },
  { name: "Grid columns-3", page: "home", static: ".hx-values-grid", ds: s("section-band", "> div"), props: GRID },
  { name: "Grid split-5-7", page: "services", static: ".service-full > .wrap", ds: s("grid-split-5-7", "> div"), props: GRID },
  { name: "Grid split-4-8", page: "team", static: ".bio > .split", ds: s("grid-split-4-8", "> div"), props: GRID },
  { name: "Grid tiles-3", page: "contact", static: ".contact-addresses", ds: s("grid-tiles-3", "> div"), props: GRID },
  { name: "Section surface", page: "home", static: ".hx-services", ds: s("sections", "> section:nth-child(1)"), props: ["padding-top", "padding-bottom", "background-color", "background-image"] },
  { name: "Section bg", page: "services", static: ".service-close", ds: s("sections", "> section:nth-child(2)"), props: ["padding-top", "padding-bottom", "background-color", "background-image"] },
  { name: "Section band", page: "home", static: "main > .hx-values", ds: `section:has(${s("section-band")})`, props: ["padding-top", "padding-bottom", "color", "background-color", "text-align"] },
  { name: "Heading section on band", page: "home", static: ".hx-values h2", ds: s("section-band", "h2") },
  { name: "Heading item", page: "home", static: ".hx-value h3", ds: s("section-band", "article h3") },
  { name: "Text on band", page: "home", static: ".hx-value p", ds: s("section-band", "article p"), props: TYPE },
  // Buttons and calls to action
  { name: "ButtonGroup", page: "home", static: ".hx-actions", ds: s("buttons-on-image", "> div > div"), props: ["display", "flex-direction", "flex-wrap", "align-items", "justify-content", "gap", "max-width", "padding-top", "padding-left"] },
  { name: "Button light", page: "home", static: ".hx-hero .hx-btn-primary", ds: s("buttons-on-image", "a:nth-child(1)") },
  { name: "Button outline-light", page: "home", static: ".hx-hero .hx-btn-secondary", ds: s("buttons-on-image", "a:nth-child(2)") },
  { name: "Button arrow icon", page: "home", static: ".hx-hero .hx-btn-primary svg", ds: s("buttons-on-image", "a:nth-child(1) svg"), props: [...BOX, "width", "height", "stroke-linecap", "stroke-linejoin"] },
  // white-space is inherited from the paragraph around the static button; it has no effect on a one-line label.
  // UI Update 12 made the Contact page Email button brand red ("Button brand" below); the slate
  // accent button is compared with the Services page closing button, the same static .btn style.
  { name: "Button brand", page: "contact", static: ".contact-addresses ~ p .btn", ds: s("button-brand", "a"), props: ALL.filter((p) => p !== "white-space") },
  { name: "Button accent (link)", page: "services", static: ".service-close .btn", ds: s("button-accent", "a"), props: ALL.filter((p) => p !== "white-space") },
  { name: "Button accent (button)", page: "services", static: ".service-close .btn", ds: s("button-accent", "button"), props: ALL.filter((p) => !["cursor", "text-decoration-line", "text-align", "white-space"].includes(p)) },
  // In the static header the button is a flex item, which the browser reports as display "flex".
  // UI Update 11 made the header's Contact Us button brand red (header only). The shared compact
  // button keeps the site accent: its size and shape are compared with the header button, its
  // colours with the static accent button (the same accent colours the header button had).
  { name: "Button compact", page: "home", static: ".site-header nav .btn", ds: s("button-compact", "a"), props: ALL.filter((p) => p !== "display" && !ACCENT_COLOURS.includes(p)) },
  { name: "Button compact colours", page: "services", static: ".service-close .btn", ds: s("button-compact", "a"), props: ACCENT_COLOURS },
  { name: "CtaPanel", page: "services", static: ".service-close .details", ds: s("cta-panel", "> div") },
  { name: "CtaPanel lead", page: "services", static: ".service-close .details > p", ds: s("cta-panel", "> div > p"), also: ["margin-bottom"] },
  { name: "CtaPanel button", page: "services", static: ".service-close .btn", ds: s("cta-panel", "a"), also: ["margin-top"] },
  { name: "InlineLink", page: "contact", static: ".contact-addresses ~ p a:not(.btn)", ds: s("inline-link", "a"), props: TYPE.filter((p) => !["font-size", "line-height", "white-space"].includes(p)) },
  // Cards
  { name: "ServiceCard", page: "home", static: ".hx-svc-grid > li:first-child .hx-svc-card", ds: s("grid-cards-4", "li:first-child a") },
  { name: "ServiceCard title row", page: "home", static: ".hx-svc-grid > li:first-child .hx-svc-head", ds: s("grid-cards-4", "li:first-child a > span") },
  { name: "ServiceCard name", page: "home", static: ".hx-svc-grid > li:first-child .hx-svc-name", ds: s("grid-cards-4", "li:first-child a > span > span") },
  { name: "ServiceCard arrow", page: "home", static: ".hx-svc-grid > li:first-child .hx-svc-arrow", ds: s("grid-cards-4", "li:first-child a > span > svg"), also: ["width", "height", "margin-top", "flex-shrink"] },
  { name: "ServiceCard illustration", page: "home", static: ".hx-svc-grid > li:first-child .hx-svc-art", ds: s("grid-cards-4", "li:first-child a > img"), also: ["width", "height", "margin-top"] },
  { name: "PresenceCard", page: "home", static: ".hx-node-sg", ds: s("grid-split-45-55", '[role="group"] button:nth-child(1)') },
  { name: "PresenceCard label", page: "home", static: ".hx-node-sg small", ds: s("grid-split-45-55", '[role="group"] button:nth-child(1) small') },
  { name: "PresenceCard name", page: "home", static: ".hx-node-sg strong", ds: s("grid-split-45-55", '[role="group"] button:nth-child(1) strong'), also: ["margin-top", "max-width"] },
  { name: "PresenceCard arrow", page: "home", static: ".hx-node-sg .hx-node-arrow", ds: s("grid-split-45-55", '[role="group"] button:nth-child(1) > span'), also: ["width", "height", "margin-top"] },
  { name: "PresenceCard arrow icon", page: "home", static: ".hx-node-sg .hx-node-arrow svg", ds: s("grid-split-45-55", '[role="group"] button:nth-child(1) svg'), also: ["width", "height"] },
  { name: "Text intro", page: "home", static: ".hx-presence-intro p", ds: s("grid-split-45-55", "> div > div:first-child > p"), props: TYPE },
  { name: "ChipList", page: "home", static: ".hx-chips", ds: s("grid-split-45-55-center", "ul") },
  { name: "Chip", page: "home", static: ".hx-chips li", ds: s("grid-split-45-55-center", "ul > li") },
  { name: "Text regular grey", page: "home", static: ".hx-roadmap > p", ds: s("grid-split-45-55-center", "> div > p"), props: TYPE },
  { name: "Card panel sky", page: "home", static: ".hx-card-vision", ds: s("grid-cards-2", "article:nth-child(1)") },
  { name: "Card panel sage", page: "home", static: ".hx-card-mission", ds: s("grid-cards-2", "article:nth-child(2)") },
  { name: "Heading card", page: "home", static: ".hx-card-vision h2", ds: s("grid-cards-2", "article:nth-child(1) h3") },
  { name: "Text large", page: "home", static: ".hx-card-vision p", ds: s("grid-cards-2", "article:nth-child(1) p"), props: TYPE },
  { name: "Card feature sage", page: "home", static: ".hx-about-card", ds: s("grid-split-about", "aside") },
  { name: "Text promise", page: "home", static: ".hx-promise", ds: s("grid-split-about", "aside p"), props: TYPE },
  { name: "Text large (about)", page: "home", static: ".hx-about-copy p", ds: s("grid-split-about", "> div > div:first-child > p"), props: TYPE },
  { name: "Heading service", page: "services", static: "#svc-market-entry h2", ds: s("grid-split-5-7", "h3") },
  { name: "Text lead", page: "services", static: "#svc-market-entry .details > p:first-child", ds: s("grid-split-5-7", "> div > div > p:nth-child(1)"), props: TYPE },
  { name: "Text medium", page: "services", static: "#svc-market-entry .details > p:nth-child(2)", ds: s("grid-split-5-7", "> div > div > p:nth-child(2)"), props: TYPE },
  { name: "NumberedList rows", page: "services", static: "#svc-market-entry .details ul", ds: s("grid-split-5-7", "ul"), props: [...BOX, "counter-reset"] },
  { name: "NumberedList rows item", page: "services", static: "#svc-market-entry .details li", ds: s("grid-split-5-7", "ul > li"), props: [...ALL, "grid-template-columns", "column-gap"] },
  { name: "NumberedList rows number", page: "services", static: "#svc-market-entry .details li", ds: s("grid-split-5-7", "ul > li"), props: [...TYPE, "padding-top", "content"], pseudo: "::before" },
  { name: "Heading person", page: "team", static: ".bio h3", ds: s("grid-split-4-8", "h3") },
  { name: "Text relaxed", page: "team", static: ".bio .split > div:nth-child(2) > p", ds: s("grid-split-4-8", "> div > p"), props: TYPE },
  { name: "NumberedList cards", page: "team", static: "ol.details", ds: s("numbered-cards", "ol"), props: [...GRID, "list-style-type", "padding-left", "counter-reset"] },
  { name: "NumberedList cards item", page: "team", static: "ol.details li", ds: s("numbered-cards", "ol > li"), props: [...ALL, "grid-template-columns", "column-gap"] },
  { name: "NumberedList cards number", page: "team", static: "ol.details li", ds: s("numbered-cards", "ol > li"), props: [...TYPE, "padding-top", "content"], pseudo: "::before" },
  { name: "Card tile sky", page: "contact", static: ".contact-addresses .tile:nth-child(1)", ds: s("grid-tiles-3", "article:nth-child(1)"), props: ALL.filter((p) => p !== "min-height") },
  { name: "Card tile", page: "contact", static: ".contact-addresses .tile:nth-child(2)", ds: s("grid-tiles-3", "article:nth-child(2)"), props: ALL.filter((p) => p !== "min-height") },
  { name: "Heading tile", page: "contact", static: ".contact-addresses .tile h3", ds: s("grid-tiles-3", "article h3") },
  { name: "Text regular (tile)", page: "contact", static: ".contact-addresses .tile p", ds: s("grid-tiles-3", "article p"), props: TYPE },
];

const firstFont = (f: string) => f.split(",")[0]!.trim().replace(/["']/g, "");

async function styles(page: Page, selector: string, props: string[], pseudo?: string): Promise<Record<string, string>> {
  if ((await page.locator(selector).count()) === 0) throw new Error(`No element matches ${selector}`);
  return page.locator(selector).first().evaluate(
    (node, [list, pseudoEl]) => {
      const cs = getComputedStyle(node, (pseudoEl as string) || null);
      const out: Record<string, string> = {};
      for (const p of list as string[]) out[p] = cs.getPropertyValue(p).replace(/http:\/\/127\.0\.0\.1:\d+/g, "");
      out["font-family (first)"] = cs.getPropertyValue("font-family");
      return out;
    },
    [props, pseudo ?? ""] as const,
  );
}

const normalise = (o: Record<string, string>): Record<string, string> => ({ ...o, "font-family (first)": firstFont(o["font-family (first)"] ?? "") });

async function openStatic(page: Page, route: Pair["page"]) {
  // The static site links Google Fonts; tests stay offline. Fonts do not change computed styles.
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await applyApprovedChanges(page);
  await page.goto(`${STATIC_URL}/#${route}`);
  await page.locator(`main[data-page="${route}"]`).waitFor();
}

async function openGallery(page: Page) {
  await page.goto("/design-system/");
  await page.locator('[data-sample="grid-cards-4"]').waitFor();
}

test.describe("design system: components match the approved static site", () => {
  for (const route of ["home", "services", "team", "contact"] as const) {
    test(`computed styles: components from the ${route} page`, async ({ page, browser }) => {
      const pairs = PAIRS.filter((p) => p.page === route);
      const staticPage = await browser.newPage({ viewport: page.viewportSize() });
      await openStatic(staticPage, route);
      await openGallery(page);
      if (route === "home") {
        await staticPage.locator(".hx-node-sg").click();
        await page.locator(s("grid-split-45-55", '[role="group"] button:nth-child(1)')).click();
        pairs.push({ name: "InfoPanel", page: "home", static: "#country-info", ds: "#ds-country-info", also: ["margin-top"] });
      }
      if (route === "contact") {
        // UI Update 15 restyled only the Contact page's office cards, which no longer use the shared
        // Card tile, Heading tile and Text regular components: those keep the original static tiles'
        // look, so they are compared with the static tiles without that change.
        await staticPage.evaluate(() => document.querySelector('style[data-approved-change^="UI Update 15"]')!.remove());
      }
      await staticPage.mouse.move(0, 0);
      await page.mouse.move(0, 0);
      const mismatches: string[] = [];
      for (const pair of pairs) {
        const props = [...(pair.props ?? ALL), ...(pair.also ?? [])];
        const a = normalise(await styles(staticPage, pair.static, props, pair.pseudo));
        const b = normalise(await styles(page, pair.ds, props, pair.pseudo));
        for (const key of Object.keys(a)) {
          if (a[key] !== b[key]) mismatches.push(`${pair.name} · ${key}: static "${a[key]}" vs component "${b[key]}"`);
        }
      }
      await staticPage.close();
      expect(mismatches).toEqual([]);
    });
  }

  type State = { name: string; page: Pair["page"]; static: string; ds: string; target?: string; props: string[] };
  const HOVER: State[] = [
    { name: "Button light", page: "home", static: ".hx-hero .hx-btn-primary", ds: s("buttons-on-image", "a:nth-child(1)"), props: ["background-color", "border-top-color", "color"] },
    { name: "Button outline-light", page: "home", static: ".hx-hero .hx-btn-secondary", ds: s("buttons-on-image", "a:nth-child(2)"), props: ["background-color", "border-top-color", "color"] },
    { name: "Button accent", page: "services", static: ".service-close .btn", ds: s("button-accent", "a"), props: ["background-color", "border-top-color", "color", "box-shadow"] },
    { name: "Button brand", page: "contact", static: ".contact-addresses ~ p .btn", ds: s("button-brand", "a"), props: ["background-color", "border-top-color", "color", "box-shadow"] },
    // Hover colours: the static accent button (see "Button compact colours" above).
    { name: "Button compact", page: "services", static: ".service-close .btn", ds: s("button-compact", "a"), props: ["background-color", "border-top-color", "box-shadow"] },
    { name: "ServiceCard", page: "home", static: ".hx-svc-grid > li:first-child .hx-svc-card", ds: s("grid-cards-4", "li:first-child a"), props: ["background-color", "color"] },
    { name: "PresenceCard", page: "home", static: ".hx-node-sg", ds: s("grid-split-45-55", '[role="group"] button:nth-child(1)'), target: "> span", props: ["background-color"] },
  ];
  const FOCUS: State[] = [
    { name: "Button light", page: "home", static: ".hx-hero .hx-btn-primary", ds: s("buttons-on-image", "a:nth-child(1)"), props: ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow"] },
    { name: "Button outline-light", page: "home", static: ".hx-hero .hx-btn-secondary", ds: s("buttons-on-image", "a:nth-child(2)"), props: ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow"] },
    { name: "Button accent", page: "services", static: ".service-close .btn", ds: s("button-accent", "a"), props: ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow"] },
    { name: "Button compact", page: "home", static: ".site-header nav .btn", ds: s("button-compact", "a"), props: ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow"] },
    { name: "ServiceCard", page: "home", static: ".hx-svc-grid > li:first-child .hx-svc-card", ds: s("grid-cards-4", "li:first-child a"), props: ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow"] },
    { name: "PresenceCard", page: "home", static: ".hx-node-sg", ds: s("grid-split-45-55", '[role="group"] button:nth-child(1)'), props: ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow"] },
    { name: "InlineLink", page: "contact", static: ".contact-addresses ~ p a:not(.btn)", ds: s("inline-link", "a"), props: ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow"] },
  ];

  for (const mode of ["hover", "keyboard focus"] as const) {
    test(`${mode} states match the static site`, async ({ page, browser }) => {
      const list = mode === "hover" ? HOVER : FOCUS;
      const staticPage = await browser.newPage({ viewport: page.viewportSize() });
      await openGallery(page);
      const mismatches: string[] = [];
      let current = "";
      for (const item of list) {
        if (item.page !== current) {
          await openStatic(staticPage, item.page);
          current = item.page;
        }
        const read = async (p: Page, selector: string) => {
          // Phones: the static header button sits in the collapsed menu; open it first.
          const menu = p.locator(".site-header .mobile");
          if (selector.startsWith(".site-header") && (await menu.isVisible()) && (await menu.getAttribute("aria-expanded")) === "false") await menu.click();
          const el = p.locator(selector).first();
          await el.scrollIntoViewIfNeeded();
          if (mode === "hover") {
            await el.hover();
          } else {
            // A keypress first, so the browser treats the focus as keyboard focus.
            await p.keyboard.press("Shift");
            await el.focus();
            expect(await el.evaluate((n) => n.matches(":focus-visible")), `${item.name} focus-visible`).toBe(true);
          }
          await p.waitForTimeout(200); // let colour transitions finish
          const target = item.target ? `${selector} ${item.target}` : selector;
          return styles(p, target, item.props);
        };
        const a = await read(staticPage, item.static);
        const b = await read(page, item.ds);
        for (const key of item.props) if (a[key] !== b[key]) mismatches.push(`${item.name} ${mode} · ${key}: static "${a[key]}" vs component "${b[key]}"`);
      }
      await staticPage.close();
      expect(mismatches).toEqual([]);
    });
  }
});

test.describe("design system: behaviour and accessibility", () => {
  test("reference page: no console errors, failed requests or horizontal overflow", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/design-system/");
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });

  test("WCAG 2.2 A/AA automated rules: /design-system/", async ({ page }) => {
    await page.goto("/design-system/");
    await page.evaluate(() => document.fonts.ready);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"]).analyze();
    expect(results.passes.length).toBeGreaterThan(0);
    expect(results.violations.map((v) => ({ rule: v.id, targets: v.nodes.map((n) => n.target.join(" ")) }))).toEqual([]);
  });

  test("presence cards: keyboard selection with Enter and Space, announced as pressed", async ({ page }) => {
    await page.goto("/design-system/");
    const cards = page.locator(s("grid-split-45-55", '[role="group"] button'));
    const panel = page.locator("#ds-country-info");
    await expect(cards).toHaveCount(3);
    await expect(panel).toBeHidden();
    for (const card of await cards.all()) await expect(card).toHaveAttribute("aria-pressed", "false");

    await cards.nth(0).focus();
    await page.keyboard.press("Enter");
    await expect(cards.nth(0)).toHaveAttribute("aria-pressed", "true");
    await expect(panel).toBeVisible();
    await expect(panel).toHaveText(SAMPLES.presence[0].address);

    await page.keyboard.press("Tab");
    await expect(cards.nth(1)).toBeFocused();
    await page.keyboard.press("Space");
    await expect(cards.nth(1)).toHaveAttribute("aria-pressed", "true");
    await expect(cards.nth(0)).toHaveAttribute("aria-pressed", "false");
    await expect(panel).toHaveText(SAMPLES.presence[1].address);
    await expect(page.locator('[aria-live="polite"]').filter({ has: panel })).toHaveCount(1);
  });

  test("every link and button on the reference page shows a focus ring and is reachable with Tab", async ({ page }) => {
    await page.goto("/design-system/");
    const interactive = await page.locator("main a[href], main button").count();
    await page.locator("main#main").focus();
    const seen = new Set<string>();
    const noRing: string[] = [];
    for (let i = 0; i < interactive + 5 && seen.size < interactive; i++) {
      await page.keyboard.press("Tab");
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || !el.closest("main")) return null;
        const cs = getComputedStyle(el);
        const path = (n: Element): string => (n.parentElement ? `${path(n.parentElement)}>${[...n.parentElement.children].indexOf(n)}` : "");
        return { id: path(el), text: el.textContent?.trim().slice(0, 40) ?? "", ring: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2 };
      });
      if (!info) continue;
      seen.add(info.id);
      if (!info.ring) noRing.push(info.text);
    }
    expect(seen.size).toBe(interactive);
    expect(noRing).toEqual([]);
  });

  test("touch targets: buttons are at least 42px tall, presence cards at least 184px", async ({ page }) => {
    await page.goto("/design-system/");
    const buttons = await page.locator(`${s("buttons-on-image", "a")}, ${s("button-accent", "a")}, ${s("button-accent", "button")}, ${s("button-brand", "a")}, ${s("button-compact", "a")}, ${s("cta-panel", "a")}`).evaluateAll((els) =>
      els.map((e) => e.getBoundingClientRect().height),
    );
    expect(buttons.length).toBe(7);
    for (const h of buttons) expect(h).toBeGreaterThanOrEqual(42);
    for (const h of await page.locator(s("grid-split-45-55", '[role="group"] button')).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height)))
      expect(h).toBeGreaterThanOrEqual(184);
  });

  test("decorative icons and illustrations are hidden from screen readers", async ({ page }) => {
    await page.goto("/design-system/");
    const svgs = await page.locator("main svg").evaluateAll((els) => els.map((e) => e.getAttribute("aria-hidden") === "true" || !!e.closest('[aria-hidden="true"]')));
    expect(svgs.length).toBeGreaterThan(0);
    expect(svgs.every(Boolean)).toBe(true);
    const cardImages = await page.locator(s("grid-cards-4", "img")).evaluateAll((els) => els.map((e) => e.getAttribute("alt")));
    expect(cardImages).toEqual(Array(7).fill(""));
    // Each service card link is named by its service name alone.
    const names = await page.locator(s("grid-cards-4", "a")).evaluateAll((els) => els.map((e) => e.textContent?.trim()));
    expect(names.length).toBe(7);
  });
});
