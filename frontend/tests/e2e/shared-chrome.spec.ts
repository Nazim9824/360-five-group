import { REDESIGNED, applyApprovedChanges } from "./approved-changes";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { HEADER } from "../../src/data/navigation";
import { revealFooter, watchPage } from "./helpers";

/*
 * Shared header, Services menu, phone menu, footer and back-to-top (Phase 05).
 *
 * Fidelity: every part is compared with the same element of the approved static website
 * (frontend/tests/reference/static-site, served unchanged on the next port). Both sites use the same element
 * structure, so one selector finds the element on each. Compared: the browser's computed styles
 * (colours, backgrounds, borders, corners, spacing, type, layout, stacking, sticky position)
 * and each element's position and size in pixels. Runs at all five review widths, and the
 * breakpoint test adds the widths on each side of every header and footer breakpoint.
 *
 * Behaviour: each interaction runs step for step on both sites and must end the same way
 * (open/closed state, labels, aria-current, focus, scroll position).
 */
const STATIC_URL = `http://127.0.0.1:${Number(process.env.TEST_PORT ?? 4310) + 1}`;

type Route = "home" | "services" | "team" | "contact";
const NEXT_PATH: Record<Route, string> = { home: "/", services: "/services/", team: "/team/", contact: "/contact/" };

const PROPS = [
  "display", "position", "top", "z-index", "visibility", "opacity", "transform", "overflow-x", "overflow-y",
  "width", "height", "min-height", "max-height", "max-width",
  "margin-top", "margin-right", "margin-bottom", "margin-left",
  "padding-top", "padding-right", "padding-bottom", "padding-left",
  "color", "background-color", "background-image", "background-size", "background-position", "background-repeat",
  "backdrop-filter", "box-shadow",
  ...["top", "right", "bottom", "left"].flatMap((s) => [`border-${s}-width`, `border-${s}-style`, `border-${s}-color`]),
  "border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius",
  "flex-direction", "flex-wrap", "align-items", "justify-content", "gap", "flex-grow", "flex-shrink", "flex-basis", "order",
  "grid-template-columns", "grid-template-rows", "grid-column-start", "grid-column-end",
  "font-size", "font-weight", "font-style", "line-height", "letter-spacing", "text-transform", "text-align",
  "text-decoration-line", "text-decoration-color", "text-underline-offset", "text-decoration-thickness",
  "white-space", "text-wrap-mode", "text-wrap-style", "font-variation-settings", "overflow-wrap", "hyphens",
  "list-style-type", "cursor", "content", "object-fit", "aspect-ratio", "fill", "stroke", "stroke-width",
  "transition-property", "transition-duration", "pointer-events", "inset",
];

type Part = { name: string; sel: string; pseudo?: "::before" | "::after" };

const H = "body > header";
const NAV = "#nav";
const MEGA = `${NAV} > details > div`;
const CARD = `${MEGA} > div:last-child > a:first-child`;
const HEADER_PARTS: Part[] = [
  { name: "header", sel: H },
  { name: "header bar", sel: `${H} > div` },
  { name: "logo link", sel: `${H} > div > a:first-child` },
  { name: "logo image", sel: `${H} > div > a:first-child img` },
  { name: "phone-menu button", sel: `${H} button[aria-controls="nav"]` },
  { name: "phone-menu icon (open)", sel: `${H} button[aria-controls="nav"] svg:first-child` },
  { name: "phone-menu icon (close)", sel: `${H} button[aria-controls="nav"] svg:last-child` },
  { name: "nav", sel: NAV },
  { name: "nav: Home", sel: `${NAV} > a:first-child` },
  { name: "nav: Services menu", sel: `${NAV} > details` },
  { name: "nav: Services summary", sel: `${NAV} summary` },
  { name: "nav: Services chevron", sel: `${NAV} summary`, pseudo: "::after" },
  { name: "nav: Our Team", sel: `${NAV} > a:nth-of-type(2)` },
  { name: "nav: Contact Us button", sel: `${NAV} > a:last-child` },
];
const MEGA_PARTS: Part[] = [
  { name: "mega panel", sel: MEGA },
  // The intro card (kicker, title, text, "Services" link) was removed in UI Update 01 (approved-changes.ts).
  { name: "mega cards", sel: `${MEGA} > div:last-child` },
  { name: "mega card 1", sel: CARD },
  { name: "mega card 1 overlay", sel: CARD, pseudo: "::before" },
  { name: "mega card 1 name", sel: `${CARD} > span:first-child` },
  { name: "mega card 1 arrow", sel: `${CARD} > span:last-child` },
  { name: "mega card 1 arrow icon", sel: `${CARD} svg` },
  { name: "mega card 4", sel: `${MEGA} > div:last-child > a:nth-child(4)` },
  { name: "mega card 7", sel: `${MEGA} > div:last-child > a:nth-child(7)` },
  { name: "mega card 7 name", sel: `${MEGA} > div:last-child > a:nth-child(7) > span:first-child` },
];
const F = "body > footer";
const P = `${F} > div > div`;
const TOP = `${P} > div:nth-child(2)`;
const COL1 = `${TOP} > div:last-child > div:first-child`;
const FOOTER_PARTS: Part[] = [
  { name: "footer", sel: F },
  { name: "footer gradient shell", sel: `${F} > div` },
  { name: "footer gradient shell ::before", sel: `${F} > div`, pseudo: "::before" },
  { name: "footer gradient shell ::after", sel: `${F} > div`, pseudo: "::after" },
  { name: "footer panel", sel: P },
  { name: "footer panel ::before", sel: P, pseudo: "::before" },
  { name: "footer head", sel: `${P} > div:nth-child(1)` },
  { name: "footer email", sel: `${P} > div:nth-child(1) > p` },
  { name: "footer email label", sel: `${P} > div:nth-child(1) > p > span` },
  { name: "footer email link", sel: `${P} > div:nth-child(1) > p > a` },
  { name: "footer top", sel: TOP },
  { name: "footer brand", sel: `${TOP} > div:first-child` },
  { name: "footer logo link", sel: `${TOP} > div:first-child > a` },
  { name: "footer logo image", sel: `${TOP} > div:first-child > a > img` },
  { name: "footer company name", sel: `${TOP} > div:first-child > h2` },
  { name: "footer description", sel: `${TOP} > div:first-child > p` },
  { name: "footer nav", sel: `${TOP} > div:last-child` },
  { name: "footer nav column 1", sel: COL1 },
  { name: "footer nav column 2", sel: `${TOP} > div:last-child > div:last-child` },
  { name: "footer quick links", sel: `${COL1} > div:first-child` },
  { name: "footer quick links title", sel: `${COL1} > div:first-child > h3` },
  { name: "footer quick links list", sel: `${COL1} > div:first-child > ul` },
  { name: "footer quick links item", sel: `${COL1} > div:first-child li:first-child` },
  { name: "footer quick link", sel: `${COL1} > div:first-child li:first-child > a` },
  { name: "footer quick link (last)", sel: `${COL1} > div:first-child li:last-child > a` },
  { name: "footer presence", sel: `${COL1} > div:last-child` },
  { name: "footer presence list", sel: `${COL1} > div:last-child > ul` },
  { name: "footer presence link", sel: `${COL1} > div:last-child li:first-child > a` },
  { name: "footer presence country", sel: `${COL1} > div:last-child li:first-child strong` },
  { name: "footer presence detail", sel: `${COL1} > div:last-child li:first-child small` },
  { name: "footer presence link (last)", sel: `${COL1} > div:last-child li:last-child > a` },
  { name: "footer services", sel: `${TOP} > div:last-child > div:last-child > div` },
  { name: "footer services title", sel: `${TOP} > div:last-child > div:last-child h3` },
  { name: "footer service link", sel: `${TOP} > div:last-child > div:last-child li:first-child > a` },
  { name: "footer service link (last)", sel: `${TOP} > div:last-child > div:last-child li:last-child > a` },
  { name: "footer bottom", sel: `${P} > div:nth-child(3)` },
  { name: "footer social", sel: `${P} > div:nth-child(3) > div:first-child` },
  { name: "footer legal", sel: `${P} > div:nth-child(3) > div:nth-child(2)` },
  { name: "footer legal links (hidden)", sel: `${P} > div:nth-child(3) > div:nth-child(2) > ul` },
  { name: "footer copyright", sel: `${P} > div:nth-child(3) > div:nth-child(2) > p` },
  { name: "back-to-top button", sel: `${P} > div:nth-child(3) > button` },
  { name: "back-to-top icon", sel: `${P} > div:nth-child(3) > button svg` },
];

type Measured = Record<string, Record<string, string>>;

/** Computed styles plus position and size. Header parts are measured from the top of the page,
 *  footer parts from the footer's own top-left corner (the page content above it differs). */
async function measure(page: Page, parts: Part[], origin: "page" | "footer"): Promise<Measured> {
  return page.evaluate(
    ([list, props, from]) => {
      const out: Record<string, Record<string, string>> = {};
      const base = from === "footer" ? document.querySelector("body > footer")!.getBoundingClientRect() : { left: 0, top: -window.scrollY };
      for (const part of list) {
        const el = document.querySelector(part.sel);
        if (!el) {
          out[part.name] = { element: "missing" };
          continue;
        }
        const cs = getComputedStyle(el, part.pseudo ?? null);
        const row: Record<string, string> = {};
        for (const p of props) row[p] = cs.getPropertyValue(p).replace(/http:\/\/127\.0\.0\.1:\d+/g, "");
        row["font-family (first)"] = cs.getPropertyValue("font-family").split(",")[0]!.trim().replace(/["']/g, "");
        // Hidden elements (display:none) have no box to compare.
        if (!part.pseudo && el.getClientRects().length > 0) {
          const r = el.getBoundingClientRect();
          // Rounded to 0.5px: the static site draws with the installed Inter Display files and the
          // migration with the self-hosted copies of the same fonts, which can differ by a fraction of a pixel.
          const px = (n: number) => String(Math.round(n * 2) / 2);
          Object.assign(row, { "box x": px(r.left - base.left), "box y": px(r.top - base.top), "box width": px(r.width), "box height": px(r.height) });
        }
        out[part.name] = row;
      }
      return out;
    },
    [parts, PROPS, origin] as const,
  );
}

/**
 * Two documented equivalences, nothing else:
 *  - "0% 0%" and "0px 0px": the build's CSS minifier writes the static `background:transparent`
 *    as `background:0 0`. With no background image both mean the same top-left corner.
 *  - pixel lengths within 0.25px: the static site draws with the installed Inter Display files,
 *    the migration with the self-hosted web-font copies of the same release; text-sized boxes
 *    can differ by a fraction of a pixel (seen: the footer email column at 1180px, 0.16px).
 */
function same(a: string | undefined, b: string | undefined): boolean {
  if (a === b) return true;
  if (a === undefined || b === undefined) return false;
  const position = (v: string) => (v === "0% 0%" ? "0px 0px" : v);
  if (position(a) === position(b)) return true;
  const numbers = (v: string) => v.match(/-?\d*\.?\d+(?=px)/g)?.map(Number) ?? [];
  const shape = (v: string) => v.replace(/-?\d*\.?\d+px/g, "#");
  const na = numbers(a);
  const nb = numbers(b);
  return na.length > 0 && shape(a) === shape(b) && na.length === nb.length && na.every((n, i) => Math.abs(n - nb[i]!) <= 0.25);
}

function differences(a: Measured, b: Measured, label: string): string[] {
  const out: string[] = [];
  for (const [name, row] of Object.entries(a)) {
    if (row.element === "missing" || b[name]?.element === "missing") {
      out.push(`${label} · ${name}: element not found (static ${row.element ?? "found"}, migrated ${b[name]?.element ?? "found"})`);
      continue;
    }
    for (const [prop, value] of Object.entries(row)) {
      if (!same(value, b[name]?.[prop])) out.push(`${label} · ${name} · ${prop}: static "${value}" vs migrated "${b[name]?.[prop]}"`);
    }
  }
  return out;
}

async function openStatic(page: Page, route: Route) {
  // The static site links Google Fonts; tests stay offline. The same fonts are installed locally.
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  await applyApprovedChanges(page);
  await page.goto(`${STATIC_URL}/#${route}`);
  await page.locator(`main[data-page="${route}"]`).waitFor();
  await page.evaluate(() => document.fonts.ready);
}

async function openNext(page: Page, route: Route) {
  await page.goto(NEXT_PATH[route]);
  await page.evaluate(() => document.fonts.ready);
}

const isPhone = (page: Page) => page.viewportSize()!.width <= 760;
const toggle = (page: Page) => page.locator(`${H} button[aria-controls="nav"]`);
const summary = (page: Page) => page.locator(`${NAV} summary`);
const settle = (page: Page) => page.waitForTimeout(300); // colour and chevron transitions (.2s)
/** UI Update 09: on phones the menu panel and its contents are redesigned (REDESIGNED.phoneMenu). */
const inPhoneMenu = (page: Page, sel: string) => isPhone(page) && (sel.startsWith(NAV) || sel.startsWith(MEGA));
/** Opens the phone menu and waits for the UI Update 09 panel to finish sliding in (.18s), so the
 * next click does not land on a moving element (the static menu had no animation). */
async function openPhoneMenu(page: Page) {
  await toggle(page).click();
  await settle(page);
}

/** Every compared state of the header and footer at the page's current width. */
async function compareStates(staticPage: Page, nextPage: Page, label: string): Promise<string[]> {
  const out: string[] = [];
  for (const p of [staticPage, nextPage]) {
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.mouse.move(0, 0);
  }
  await Promise.all([settle(staticPage), settle(nextPage)]);
  // 1. Closed. On phones the menu's own parts are left out (redesigned, see REDESIGNED.phoneMenu):
  // the header bar, logo and menu button are still compared.
  const closedParts = HEADER_PARTS.filter((part) => !inPhoneMenu(nextPage, part.sel));
  out.push(...differences(await measure(staticPage, closedParts, "page"), await measure(nextPage, closedParts, "page"), `${label} closed`));
  out.push(...differences(await measure(staticPage, FOOTER_PARTS, "footer"), await measure(nextPage, FOOTER_PARTS, "footer"), `${label} footer`));
  // 2. Phones: the open menu is the UI Update 09 panel, tested in phone-menu.spec.ts.
  if (isPhone(nextPage)) return out;
  // 3. Services menu open.
  for (const p of [staticPage, nextPage]) await summary(p).click();
  await Promise.all([settle(staticPage), settle(nextPage)]);
  const open = [...HEADER_PARTS, ...MEGA_PARTS];
  out.push(...differences(await measure(staticPage, open, "page"), await measure(nextPage, open, "page"), `${label} Services open`));
  // Back to closed for the next width.
  for (const p of [staticPage, nextPage]) {
    await p.keyboard.press("Escape");
    if (await p.locator(`${NAV}`).evaluate((n) => getComputedStyle(n).display !== "none" && n.className.includes("open"))) await toggle(p).click();
  }
  return out;
}

async function pair(browser: Browser, page: Page, route: Route) {
  const staticPage = await browser.newPage({ viewport: page.viewportSize() });
  await openStatic(staticPage, route);
  await openNext(page, route);
  return staticPage;
}

test.describe("shared header, menus and footer match the approved static site", () => {
  for (const route of ["home", "services", "team", "contact"] as const) {
    test(`computed styles, positions and sizes: ${route} page`, async ({ page, browser }) => {
      const staticPage = await pair(browser, page, route);
      const mismatches = await compareStates(staticPage, page, route);
      await staticPage.close();
      expect(mismatches).toEqual([]);
    });
  }

  test("just below, at and above every header and footer breakpoint", async ({ page, browser }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the breakpoint widths are set by this test; once is enough");
    test.setTimeout(300_000); // 17 widths, two pages each, every menu state
    const staticPage = await pair(browser, page, "team");
    const homeStatic = await browser.newPage();
    await openStatic(homeStatic, "home");
    const homeNext = await browser.newPage({ baseURL: info.project.use.baseURL });
    await openNext(homeNext, "home");
    const mismatches: string[] = [];
    // Header: 760 (phone menu), 370 (smallest phones), 1023/761 (two-column Services cards).
    // Footer: 1180, 900 and 600.
    for (const width of [1181, 1180, 1179, 1024, 1023, 901, 900, 899, 761, 760, 759, 601, 600, 599, 371, 370, 369]) {
      for (const [s, n, name] of [[staticPage, page, "team"], [homeStatic, homeNext, "home"]] as const) {
        await s.setViewportSize({ width, height: 800 });
        await n.setViewportSize({ width, height: 800 });
        mismatches.push(...(await compareStates(s, n, `${name} ${width}px`)));
      }
    }
    await Promise.all([staticPage.close(), homeStatic.close(), homeNext.close()]);
    expect(mismatches).toEqual([]);
  });

  type State = { name: string; route: Route; sel: string; menu?: boolean; props: string[] };
  const COLOURS = ["color", "background-color", "border-top-color", "box-shadow", "text-decoration-line"];
  const RING = ["outline-style", "outline-width", "outline-color", "outline-offset", "box-shadow"];
  const STATES: State[] = [
    { name: "nav: Home", route: "team", sel: `${NAV} > a:first-child`, props: COLOURS },
    { name: "nav: Services summary", route: "team", sel: `${NAV} summary`, props: COLOURS },
    { name: "nav: Our Team", route: "home", sel: `${NAV} > a:nth-of-type(2)`, props: COLOURS },
    { name: "nav: Contact Us button", route: "home", sel: `${NAV} > a:last-child`, props: COLOURS },
    { name: "logo", route: "team", sel: `${H} > div > a:first-child`, props: COLOURS },
    { name: "mega card", route: "team", sel: CARD, menu: true, props: COLOURS },
    { name: "footer email link", route: "team", sel: `${P} > div:nth-child(1) > p > a`, props: COLOURS },
    { name: "footer quick link", route: "team", sel: `${COL1} > div:first-child li:first-child > a`, props: COLOURS },
    { name: "footer presence link", route: "team", sel: `${COL1} > div:last-child li:first-child > a`, props: COLOURS },
    { name: "footer service link", route: "team", sel: `${TOP} > div:last-child > div:last-child li:first-child > a`, props: COLOURS },
    { name: "footer logo", route: "team", sel: `${TOP} > div:first-child > a`, props: COLOURS },
    { name: "back-to-top button", route: "team", sel: `${P} > div:nth-child(3) > button`, props: COLOURS },
  ];

  for (const mode of ["hover", "keyboard focus"] as const) {
    test(`${mode} states match the static site`, async ({ page, browser }) => {
      const staticPage = await browser.newPage({ viewport: page.viewportSize() });
      const mismatches: string[] = [];
      let current: Route | null = null;
      const list = mode === "hover" ? STATES : [...STATES.map((s) => ({ ...s, props: RING })), { name: "phone-menu button", route: "team" as Route, sel: `${H} button[aria-controls="nav"]`, props: RING }];
      for (const item of list) {
        if (item.route !== current) {
          await openStatic(staticPage, item.route);
          await openNext(page, item.route);
          current = item.route;
        }
        const read = async (p: Page) => {
          if (inPhoneMenu(p, item.sel)) return { skipped: REDESIGNED.phoneMenu } as Record<string, string>;
          await p.keyboard.press("Escape");
          if (isPhone(p) && (item.sel.startsWith(NAV) || item.sel.startsWith(MEGA)) && (await toggle(p).getAttribute("aria-expanded")) === "false") await toggle(p).click();
          if (item.menu && !(await p.locator(`${NAV} > details`).evaluate((d) => (d as HTMLDetailsElement).open))) await summary(p).click();
          const el = p.locator(item.sel).first();
          if (!(await el.isVisible())) return { hidden: "not shown at this width" } as Record<string, string>;
          if (await el.evaluate((e) => e.closest("footer") !== null)) await revealFooter(p); // UI Update 16
          else await el.scrollIntoViewIfNeeded();
          if (mode === "hover") await el.hover();
          else {
            await p.keyboard.press("Shift");
            await el.focus();
          }
          await settle(p);
          return el.evaluate((n, props) => {
            const cs = getComputedStyle(n);
            return Object.fromEntries((props as string[]).map((k) => [k, cs.getPropertyValue(k)]));
          }, item.props);
        };
        const a = await read(staticPage);
        const b = await read(page);
        for (const key of Object.keys(a)) if (a[key] !== b[key]) mismatches.push(`${item.name} ${mode} · ${key}: static "${a[key]}" vs migrated "${b[key]}"`);
        await staticPage.mouse.move(0, 0);
        await page.mouse.move(0, 0);
      }
      await staticPage.close();
      expect(mismatches).toEqual([]);
    });
  }
});

/** Runs the same steps on both sites and returns what each ended with. */
async function both<T>(page: Page, browser: Browser, route: Route, steps: (p: Page, site: "static" | "next") => Promise<T>) {
  const staticPage = await pair(browser, page, route);
  const a = await steps(staticPage, "static");
  const b = await steps(page, "next");
  await staticPage.close();
  return { static: a, next: b };
}

const state = (p: Page) =>
  p.evaluate(() => {
    const nav = document.getElementById("nav")!;
    const toggleButton = document.querySelector<HTMLButtonElement>('button[aria-controls="nav"]')!;
    const active = document.activeElement;
    return {
      phoneMenuOpen: getComputedStyle(nav).display !== "none" && toggleButton.getAttribute("aria-expanded") === "true",
      toggleExpanded: toggleButton.getAttribute("aria-expanded"),
      toggleLabel: toggleButton.getAttribute("aria-label"),
      servicesOpen: (nav.querySelector("details") as HTMLDetailsElement).open,
      focus: active === document.body || !active ? "body" : `${active.tagName.toLowerCase()} ${(active.getAttribute("aria-label") ?? active.textContent ?? "").trim().slice(0, 30)}`,
      current: [...document.querySelectorAll("#nav [aria-current]")].map((e) => `${e.tagName.toLowerCase()}: ${e.textContent!.trim()}`),
      scrollY: Math.round(window.scrollY),
    };
  });

test.describe("shared header, menus and footer behave like the static site", () => {
  test("Services menu: opens and closes with the mouse, Enter and Space", async ({ page, browser }) => {
    const result = await both(page, browser, "team", async (p) => {
      const log: unknown[] = [];
      if (isPhone(p)) await openPhoneMenu(p);
      await summary(p).click();
      log.push((await state(p)).servicesOpen);
      await summary(p).click();
      log.push((await state(p)).servicesOpen);
      await summary(p).focus();
      await p.keyboard.press("Enter");
      log.push((await state(p)).servicesOpen);
      await p.keyboard.press("Space");
      log.push((await state(p)).servicesOpen);
      // Tab from the summary goes into the open menu, not past it.
      await p.keyboard.press("Enter");
      await p.keyboard.press("Tab");
      log.push(await p.evaluate(() => !!document.activeElement?.closest("#nav details > div")));
      return log;
    });
    expect(result.next).toEqual(result.static);
    expect(result.next).toEqual([true, false, true, false, true]);
  });

  test("Escape closes the Services menu and returns focus to its summary", async ({ page, browser }) => {
    const result = await both(page, browser, "team", async (p) => {
      if (isPhone(p)) await openPhoneMenu(p);
      await summary(p).click();
      await p.locator(CARD).focus();
      await p.keyboard.press("Escape");
      return state(p);
    });
    expect(result.next).toEqual(result.static);
    expect(result.next.servicesOpen).toBe(false);
  });

  test("phone menu: button label, open and close, Escape returns focus to the button", async ({ page, browser }) => {
    test.skip(!isPhone(page), "the phone menu shows at 760px and below");
    const result = await both(page, browser, "team", async (p) => {
      const log = [await state(p)];
      await toggle(p).click();
      log.push(await state(p));
      await p.keyboard.press("Tab"); // into the menu: Home
      await p.keyboard.press("Escape");
      log.push(await state(p));
      await toggle(p).click();
      await toggle(p).click();
      log.push(await state(p));
      return log;
    });
    expect(result.next).toEqual(result.static);
    expect(result.next.map((s) => s.toggleLabel)).toEqual([HEADER.openMenu, HEADER.closeMenu, HEADER.openMenu, HEADER.openMenu]);
    expect(result.next[2]!.focus).toBe(`button ${HEADER.openMenu}`);
  });

  test("phone menu: a long menu scrolls inside the screen", async ({ page, browser }) => {
    test.skip(!isPhone(page), "the phone menu shows at 760px and below");
    // UI Update 09: the floating panel is not the static menu any more (REDESIGNED.phoneMenu), so
    // the result is checked on its own instead of being compared with the static site.
    const result = await both(page, browser, "team", async (p) => {
      // Since UI Update 01 (intro card removed) the open menu fits a full phone screen, so a short
      // screen (landscape phone or browser bars shown) makes the menu longer than the screen.
      await p.setViewportSize({ width: page.viewportSize()!.width, height: 560 });
      await openPhoneMenu(p);
      await summary(p).click();
      const nav = p.locator(NAV);
      const before = await nav.evaluate((n) => ({ overflow: getComputedStyle(n).overflowY, scrolls: n.scrollHeight > n.clientHeight, bottom: Math.round(n.getBoundingClientRect().bottom) }));
      await nav.hover();
      await p.mouse.wheel(0, 400);
      await p.waitForTimeout(300);
      const scrolled = await nav.evaluate((n) => Math.round(n.scrollTop));
      // The last card can be reached and clicked.
      const last = p.locator(`${MEGA} > div:last-child > a:last-child`);
      await last.scrollIntoViewIfNeeded();
      return { ...before, scrolled: scrolled > 0, lastVisible: await last.isVisible(), pageScrollY: await p.evaluate(() => Math.round(window.scrollY)) };
    });
    expect(result.next).toMatchObject({ overflow: "auto", scrolls: true, scrolled: true, lastVisible: true, pageScrollY: 0 });
    expect(result.next.bottom).toBeLessThanOrEqual(560);
  });

  test("choosing a link closes the menus and marks the new current page", async ({ page, browser }) => {
    const result = await both(page, browser, "team", async (p, site) => {
      const log: unknown[] = [];
      if (isPhone(p)) await openPhoneMenu(p);
      await summary(p).click();
      await p.locator(`${MEGA} [data-service="gateway-to-india"]`).click();
      await p.waitForURL(site === "static" ? /#gateway-to-india$/ : /\/services\/#gateway-to-india$/);
      await p.waitForTimeout(400);
      log.push(await state(p));
      if (isPhone(p)) await openPhoneMenu(p);
      await p.locator(`${NAV} > a:nth-of-type(2)`).click();
      await p.waitForURL(site === "static" ? /#team$/ : /\/team\/$/);
      await p.waitForTimeout(400);
      log.push(await state(p));
      return log.map((s) => ({ ...(s as object), scrollY: undefined, focus: undefined }));
    });
    expect(result.next).toEqual(result.static);
    expect(result.next[0]).toMatchObject({ servicesOpen: false, phoneMenuOpen: false, current: ["summary: Services", "a: Gateway to India"] });
  });

  test("the current page is marked on every page and service address", async ({ page, browser }) => {
    const addresses: Array<[string, string]> = [
      ["#home", "/"],
      ["#about", "/#about"],
      ["#services", "/services/"],
      ["#market-entry", "/services/#market-entry"],
      ["#management-consulting", "/services/#management-consulting"],
      ["#team", "/team/"],
      ["#contact", "/contact/"],
    ];
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "home");
    for (const [hash, path] of addresses) {
      await staticPage.goto(`${STATIC_URL}/${hash}`);
      await staticPage.waitForTimeout(100);
      await page.goto(path);
      await page.waitForTimeout(100);
      const a = (await state(staticPage)).current;
      const b = (await state(page)).current;
      expect(b, `${path} (static ${hash})`).toEqual(a);
      expect(b.length, path).toBeGreaterThan(0);
    }
    await staticPage.close();
  });

  test("skip link closes open menus and moves focus to the page content", async ({ page, browser }) => {
    const result = await both(page, browser, "team", async (p) => {
      if (isPhone(p)) await openPhoneMenu(p);
      await summary(p).click();
      const url = p.url();
      await p.locator("a.skip").focus();
      await p.keyboard.press("Enter");
      await p.waitForTimeout(200);
      const s = await state(p);
      // (The scroll position depends on the page content above <main>, not on the header.)
      return { ...s, scrollY: undefined, focus: await p.evaluate(() => document.activeElement?.id), urlUnchanged: p.url() === url };
    });
    expect(result.next).toEqual(result.static);
    expect(result.next).toMatchObject({ servicesOpen: false, phoneMenuOpen: false, focus: "main", urlUnchanged: true });
  });

  test("back to top: jumps to the top and moves focus to the header logo", async ({ page, browser }) => {
    const result = await both(page, browser, "home", async (p) => {
      const button = p.getByRole("button", { name: "Back to top" });
      await revealFooter(p); // UI Update 16: the footer is uncovered at the end of the page
      const before = await p.evaluate(() => Math.round(window.scrollY));
      await button.focus();
      await p.keyboard.press("Enter");
      await p.waitForTimeout(100); // instant: no smooth scroll to wait for
      const s = await state(p);
      return { scrolledFirst: before > 0, scrollY: s.scrollY, focus: s.focus };
    });
    expect(result.next).toEqual(result.static);
    expect(result.next).toMatchObject({ scrolledFirst: true, scrollY: 0, focus: "a 360 Five Group home" });
  });

  test("the Services menu stays open on an outside click (as on the static site)", async ({ page, browser }) => {
    test.skip(isPhone(page), "desktop menu");
    const result = await both(page, browser, "team", async (p) => {
      await summary(p).click();
      await p.mouse.click(5, page.viewportSize()!.height - 5);
      return (await state(p)).servicesOpen;
    });
    expect(result.next).toBe(result.static);
  });
});

test.describe("shared header, menus and footer: accessibility and layout", () => {
  for (const [name, open] of [["menus closed", "none"], ["Services menu open", "services"], ["phone menu open", "phone"]] as const) {
    test(`WCAG 2.2 A/AA automated rules: ${name}`, async ({ page }) => {
      test.skip(open === "phone" && !isPhone(page), "phones only");
      await page.goto("/team/");
      await page.evaluate(() => document.fonts.ready);
      if ((open === "phone" || open === "services") && isPhone(page)) await openPhoneMenu(page);
      if (open === "services") await summary(page).click();
      await settle(page);
      const results = await new AxeBuilder({ page })
        .include("body > header")
        .include("body > footer")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"])
        .analyze();
      expect(results.passes.length).toBeGreaterThan(0);
      expect(results.violations.map((v) => ({ rule: v.id, targets: v.nodes.map((n) => n.target.join(" ")) }))).toEqual([]);
    });
  }

  test("no horizontal overflow, console errors or failed requests with any menu open", async ({ page }) => {
    const problems = watchPage(page);
    for (const route of ["/", "/services/", "/team/", "/contact/"]) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");
      const overflow = async (label: string) => {
        const px = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(px, `${route} ${label}: overflows by ${px}px`).toBeLessThanOrEqual(0);
      };
      await overflow("closed");
      if (isPhone(page)) {
        await toggle(page).click();
        await overflow("phone menu open");
      }
      await summary(page).click();
      await settle(page);
      await overflow("Services open");
    }
    expect(problems).toEqual([]);
  });

  test("touch targets: same sizes as the static site; phone-menu targets at least 42px tall", async ({ page, browser }) => {
    const result = await both(page, browser, "team", async (p) => {
      if (isPhone(p)) await openPhoneMenu(p);
      await summary(p).click();
      await settle(p);
      return p.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("body > header a, body > header button, body > header summary, body > footer a, body > footer button")]
          .filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden")
          .map((e) => {
            const r = e.getBoundingClientRect();
            return { header: !!e.closest("#nav") || e.matches('button[aria-controls="nav"]'), name: (e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 30), width: Math.round(r.width), height: Math.round(r.height) };
          }),
      );
    });
    // On phones the menu's targets are the UI Update 09 panel's rows (REDESIGNED.phoneMenu): the
    // other targets (logo, menu button, footer) are still compared with the static site.
    const comparable = (list: typeof result.next) => (isPhone(page) ? list.filter((t) => !t.header || t.name === HEADER.openMenu || t.name === HEADER.closeMenu) : list);
    expect(comparable(result.next)).toEqual(comparable(result.static));
    const header = result.next.filter((t) => t.header);
    expect(header.length).toBeGreaterThan(5);
    // Phone menu and its button: the static Contact Us button is 42px tall; every other menu target is
    // at least 44px. (The header logo, 39px tall at 370px and below, is sized as on the static site.)
    // The 35px "Services" text link of the menu's intro card was the one exception; the card was
    // removed in UI Update 01, so every phone-menu target is now checked.
    if (isPhone(page)) {
      for (const t of header) expect(t.height, t.name).toBeGreaterThanOrEqual(42);
      // UI Update 09: every row of the panel is at least 44px tall.
      for (const t of header.filter((x) => x.name !== HEADER.openMenu && x.name !== HEADER.closeMenu)) expect(t.height, t.name).toBeGreaterThanOrEqual(44);
    }
  });

  test("decorative icons are hidden from screen readers; the logo link is named", async ({ page }) => {
    await page.goto("/team/");
    const svgs = await page.locator("body > header svg, body > footer svg").evaluateAll((els) => els.map((e) => e.getAttribute("aria-hidden") === "true" || !!e.closest('[aria-hidden="true"]')));
    // 10 since the menu intro card's arrow went in UI Update 01; 14 with the four phone-menu icons (UI Update 09).
    expect(svgs.length).toBe(14);
    expect(svgs.every(Boolean)).toBe(true);
    await expect(page.getByRole("link", { name: "360 Five Group home" })).toHaveCount(2);
    // On phones the main navigation is hidden until the menu button opens it (as on the static site).
    await expect(page.getByRole("navigation", { name: "Main navigation", includeHidden: true })).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: "Footer quick links" })).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: "Footer services" })).toHaveCount(1);
  });

  test("Services menu photos stay switched off (as on the static site)", async ({ page }) => {
    await page.goto("/team/");
    const photos = await page.locator(`${MEGA} a`).evaluateAll((els) => els.map((e) => getComputedStyle(e).getPropertyValue("--mega-photo").trim()));
    expect(photos.every((p) => p === "")).toBe(true);
    expect(await page.locator(`${MEGA} img`).count()).toBe(0);
  });

  test("UI Update 09: the back-to-top button keeps its light border on hover", async ({ page }) => {
    await page.goto("/team/");
    const button = page.locator("[data-back-to-top]");
    await button.scrollIntoViewIfNeeded();
    const border = () => button.evaluate((el) => getComputedStyle(el).borderTopColor);
    const before = await border();
    expect(before).toBe("rgb(232, 232, 232)");
    await button.hover();
    await expect.poll(border).toBe(before);
  });

  test("UI Update 11: the header accent is brand red (header only)", async ({ page }) => {
    test.skip(isPhone(page), "the phone menu has its own row colours (phone-menu.spec.ts)");
    const RED = "rgb(215, 25, 32)";
    const BLACK = "rgb(17, 17, 17)";
    const style = (sel: string, prop: "color" | "backgroundColor" | "borderTopColor" | "textDecorationColor") =>
      page.locator(sel).first().evaluate((el, p) => getComputedStyle(el)[p], prop);
    await page.goto("/team/");
    await page.evaluate(() => document.fonts.ready);
    // The current page link and its underline are red.
    const current = `${H} nav > a[aria-current="page"]`;
    expect(await style(current, "color")).toBe(RED);
    expect(await style(current, "textDecorationColor")).toBe(RED);
    // The Contact Us button is red, with white text (black on hover since UI Update 12).
    const button = `${H} nav a[href="/contact/"]`;
    expect(await style(button, "backgroundColor")).toBe(RED);
    expect(await style(button, "borderTopColor")).toBe(RED);
    expect(await style(button, "color")).toBe("rgb(255, 255, 255)");
    await page.locator(button).hover();
    await expect.poll(() => style(button, "backgroundColor")).toBe(BLACK);
    // Other links turn red on hover.
    const home = `${H} nav > a[href="/"]`;
    await page.locator(home).hover();
    await expect.poll(() => style(home, "color")).toBe(RED);
    // The rest of the site keeps its accent colour. The Services page closing button was the
    // website's last accent button until UI Update 17 made it brand red, so the accent button on the
    // design-system reference page is checked instead (the same component and styles).
    await page.goto("/design-system/");
    expect(await style('[data-sample="button-accent"] a', "backgroundColor")).toBe("rgb(61, 90, 115)");
  });

  test("UI Update 12: the Email and header Contact Us buttons fade to black on hover", async ({ page }) => {
    const RED = "rgb(215, 25, 32)";
    const BLACK = "rgb(17, 17, 17)";
    const look = (sel: string) =>
      page.locator(sel).first().evaluate((el) => {
        const cs = getComputedStyle(el);
        const svg = el.querySelector("svg");
        return { background: cs.backgroundColor, border: cs.borderTopColor, color: cs.color, fade: `${cs.transitionProperty} ${cs.transitionDuration}`, arrow: svg ? getComputedStyle(svg).transform : null };
      });
    await page.goto("/contact/");
    const email = 'main a[href^="mailto:"][class*="_brand"]';
    await page.locator(email).scrollIntoViewIfNeeded();
    expect(await look(email)).toMatchObject({ background: RED, border: RED, color: "rgb(255, 255, 255)", arrow: "none" });
    expect((await look(email)).fade).toBe("background, border-color 0.2s, 0.2s");
    await page.locator(email).hover();
    await expect.poll(() => look(email)).toMatchObject({ background: BLACK, border: BLACK, color: "rgb(255, 255, 255)", arrow: "matrix(1, 0, 0, 1, 4, 0)" });
    if (isPhone(page)) return; // the phone menu has its own rows (phone-menu.spec.ts)
    const button = `${H} nav a[href="/contact/"]`;
    expect((await look(button)).fade).toBe("background, border-color 0.2s, 0.2s");
    await page.mouse.move(0, 0);
    await page.locator(button).hover();
    await expect.poll(() => look(button)).toMatchObject({ background: BLACK, border: BLACK, color: "rgb(255, 255, 255)" });
  });
});
