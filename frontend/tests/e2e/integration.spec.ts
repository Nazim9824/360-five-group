import { ADDED_BACKGROUNDS, ADDED_ICONS, ADDED_IMAGES, ADDED_PAGE_ICONS, applyApprovedChanges } from "./approved-changes";
import { expect, test, type Page } from "@playwright/test";
import { HOME_PRESENCE } from "../../src/data/home";
import { SERVICES } from "../../src/data/services";
import { TEAM_LEADERSHIP, TEAM_LEADERSHIP_BANNERS, TEAM_PARTNERS } from "../../src/data/team-page";
import { CONTACT_DETAILS } from "../../src/data/contact-page";
import { revealFooter, ROUTES, topOf, watchPage } from "./helpers";
import { STATIC_URL, openStatic } from "./static-compare";

/*
 * Phase 10: the four pages as one website. Real clicks through the built site (no simulated
 * navigation): every kind of link, menus, anchors, the Regional Presence selector after a client-side
 * page change, Back and Forward, refresh, old links, keyboard use, and every link compared with the
 * approved static site.
 */
const EMAIL = "mailto:md@360fivegroup.com";
const WEBSITE = "https://www.360fivegroup.com";
const PAGES = ["/", "/services/", "/team/", "/contact/"] as const;
const KEEP = new Set(["#main"]); // the skip link stays on its page
const PAGE_OF: Record<string, string> = { home: "/", services: "/services/", team: "/team/", contact: "/contact/" };
const SERVICE_KEYS = new Set<string>(SERVICES.map((s) => s.key));

/** The address of a static-site link on the new site (the same table as src/lib/legacy-hash.ts, for links). */
const migrated = (href: string) => {
  if (!href.startsWith("#") || KEEP.has(href)) return href;
  const key = href.slice(1);
  if (PAGE_OF[key]) return PAGE_OF[key];
  if (SERVICE_KEYS.has(key)) return `/services/#${key}`;
  return `/#${key}`;
};

const nav = (page: Page) => page.locator('nav[aria-label="Main navigation"]');
const toggle = (page: Page) => page.locator('button[aria-controls="nav"]');
const isPhone = (page: Page) => toggle(page).isVisible();
async function openPhoneMenu(page: Page) {
  if ((await isPhone(page)) && (await toggle(page).getAttribute("aria-expanded")) === "false") {
    await toggle(page).click();
    await page.waitForTimeout(300); // UI Update 09: the phone menu slides in over .18s
  }
}
const stayed = (page: Page) => page.evaluate(() => (window as unknown as { __stayed?: boolean }).__stayed === true);
/** Waits until the page has stopped scrolling (smooth scrolling), as a visitor would before the next click. */
async function settle(page: Page) {
  let last = -1;
  let still = 0;
  for (let i = 0; i < 60 && still < 4; i++) {
    const y = await page.evaluate(() => scrollY);
    still = y === last ? still + 1 : 0;
    last = y;
    await page.waitForTimeout(100);
  }
}
/** Section tops land just below the sticky header (scroll-padding-top 96px / 82px), or the page is at its end. */
async function atSection(page: Page, hash: string) {
  const top = await topOf(page, hash);
  const atEnd = await page.evaluate(() => Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight);
  return top >= 0 && (top <= 120 || atEnd) ? "ok" : `${hash}: ${top}px from the top`;
}
const landed = async (page: Page, path: string, hash = "") => {
  await page.waitForURL((u) => u.pathname === path && u.hash === hash);
  await expect(page.locator("h1")).toHaveText(ROUTES.find((r) => r.path === path)!.h1);
  await settle(page);
  if (hash) expect(await atSection(page, hash)).toBe("ok");
  else expect(await page.evaluate(() => scrollY), `${path}: at the top`).toBe(0);
};
const menusClosed = async (page: Page) => {
  expect(await nav(page).locator("details").evaluate((d) => (d as HTMLDetailsElement).open)).toBe(false);
  if (await isPhone(page)) await expect(toggle(page)).toHaveAttribute("aria-expanded", "false");
};

test.describe("the four pages as one website", () => {
  test("one visit through every kind of link, by real clicks, without a full page reload", async ({ page }) => {
    const problems = watchPage(page);
    await page.goto("/");
    await page.evaluate(() => ((window as unknown as { __stayed: boolean }).__stayed = true));

    // Hero Services button → Services page, at the top.
    await page.locator("main a[href='/services/']").first().click();
    await landed(page, "/services/");

    // Services menu (phone: inside the phone menu) → one service, from the page it is on.
    await openPhoneMenu(page);
    await nav(page).locator("summary").click();
    await nav(page).locator('details a[href="/services/#gateway-to-india"]').filter({ visible: true }).click();
    await landed(page, "/services/", "#gateway-to-india");
    await menusClosed(page);

    // Header → Our Team (at the top), then footer → a Home section.
    await openPhoneMenu(page);
    await nav(page).locator('> a[href="/team/"]').click();
    await landed(page, "/team/");
    await menusClosed(page);
    await revealFooter(page);
    await page.locator('footer a[href="/#about"]').click();
    await landed(page, "/", "#about");

    // Homepage service card → its section on the Services page.
    await page.locator('main a[href="/services/#cfo-advisory"]').click();
    await landed(page, "/services/", "#cfo-advisory");

    // Services closing Contact Us button → Contact Us; its email and website links.
    await page.locator('main a[href="/contact/"]').click();
    await landed(page, "/contact/");
    // UI Update 20: the Email button and, in the Business Inquiry column, the email address itself.
    await expect(page.locator(`main a[href="${EMAIL}"]`)).toHaveText([/Email/, "md@360fivegroup.com"]);
    await expect(page.locator(`main a[href="${WEBSITE}"]`)).toHaveAttribute("target", "_blank");
    await expect(page.locator(`footer a[href="${EMAIL}"]`)).toHaveText("md@360fivegroup.com");

    // Header logo → Home; the Regional Presence selector works after a client-side page change.
    await page.locator("header a[data-site-logo]").click();
    await landed(page, "/");
    const group = page.getByRole("group", { name: HOME_PRESENCE.groupLabel });
    await group.getByRole("button").nth(1).scrollIntoViewIfNeeded();
    await group.getByRole("button").nth(1).click();
    await expect(group.getByRole("button").nth(1)).toHaveAttribute("aria-pressed", "true");
    expect(await page.locator(`#${HOME_PRESENCE.infoId}`).evaluate((el) => (el as HTMLElement).innerText)).toBe(HOME_PRESENCE.countries[1]!.address);

    // Footer back to top.
    await page.locator("[data-back-to-top]").click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(page.locator("header a[data-site-logo]")).toBeFocused();

    expect(await stayed(page)).toBe(true); // the whole visit ran inside one page load
    expect(problems).toEqual([]);

    // Back through the whole visit, then Forward: each step shows its page, at its section or at the top
    // (as on the static site; compared step by step with the static site below).
    const history: Array<[string, string]> = [["/contact/", ""], ["/services/", "#cfo-advisory"], ["/", "#about"], ["/team/", ""], ["/services/", "#gateway-to-india"], ["/services/", ""], ["/", ""]];
    for (const [path, hash] of history) {
      await page.goBack();
      await landed(page, path, hash);
    }
    for (const [path, hash] of [["/services/", ""], ["/services/", "#gateway-to-india"], ["/team/", ""]] as const) {
      await page.goForward();
      await landed(page, path, hash);
    }
    expect(await stayed(page)).toBe(true);
    expect(problems).toEqual([]);
  });

  test("refresh after client-side navigation keeps the page and the section", async ({ page }) => {
    await page.goto("/team/");
    await openPhoneMenu(page);
    await nav(page).locator("summary").click();
    await nav(page).locator('details a[href="/services/#compliance"]').filter({ visible: true }).click();
    await landed(page, "/services/", "#compliance");
    await page.reload();
    await landed(page, "/services/", "#compliance");
    await revealFooter(page);
    await page.locator('footer a[href="/contact/"]').first().click();
    await landed(page, "/contact/");
    await page.reload();
    await landed(page, "/contact/");
    await expect(page.locator(`nav[aria-label="Main navigation"] a[aria-current="page"]`)).toHaveAttribute("href", "/contact/");
  });

  test("footer Privacy Policy and Terms & Conditions: hidden as on the static site; their old addresses go to Home", async ({ page, browser }) => {
    // The static site hides both links (no pages yet) and sends #privacy and #terms to Home.
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await openStatic(staticPage, "team");
    for (const from of PAGES) {
      await page.goto(from);
      for (const key of ["privacy", "terms"]) {
        await expect(page.locator(`footer a[href="/#${key}"]`)).toBeHidden();
        await expect(staticPage.locator(`footer a[href="#${key}"]`)).toBeHidden();
      }
    }
    await staticPage.close();
    for (const key of ["privacy", "terms"]) {
      await page.goto(`/#${key}`);
      await page.waitForURL((u) => u.pathname === "/" && u.hash === "");
      await expect(page.locator("h1")).toHaveText(ROUTES[0].h1);
    }
  });

  test("keyboard only: Enter follows links across pages; focus stays visible; the skip link works on each new page", async ({ page }) => {
    test.skip(await (async () => { await page.goto("/"); return isPhone(page); })(), "phone menu keyboard use is covered by shared-chrome.spec.ts");
    for (const path of ["/team/", "/contact/", "/"]) {
      const link = nav(page).locator(`> a[href="${path}"]`);
      await link.focus();
      await page.keyboard.press("Enter");
      await landed(page, path);
      // Focus is not lost: it is still on a visible link in the header, drawn with a focus ring.
      expect(await page.evaluate(() => {
        const a = document.activeElement as HTMLElement;
        return a !== document.body && a.matches(":focus-visible") && getComputedStyle(a).outlineStyle !== "none" && !!a.closest("header");
      })).toBe(true);
      // The skip link still works on the new page (Tab order from the top is tested in quality.spec.ts).
      await page.locator("a.skip").focus();
      await page.keyboard.press("Enter");
      await expect(page.locator("main")).toBeFocused();
    }
  });
});

test.describe("every link on every page", () => {
  test("internal links lead to a real page and section; email and website links are the approved ones", async ({ page, request }, info) => {
    test.skip(info.project.name !== "chromium-1440", "the links are the same at every width");
    const ids: Record<string, Set<string>> = {};
    const links = new Set<string>();
    for (const path of PAGES) {
      await page.goto(path);
      ids[path] = new Set(await page.locator("[id]").evaluateAll((els) => els.map((e) => e.id)));
      for (const href of await page.locator("a[href]").evaluateAll((els) => els.map((e) => e.getAttribute("href")!))) links.add(href);
    }
    const legacyOnly = new Set(["/#privacy", "/#terms"]); // redirected to Home, as on the static site (tested above)
    const bad: string[] = [];
    for (const href of links) {
      if (href === "#main") continue;
      if (href.startsWith("mailto:")) { if (href !== EMAIL) bad.push(href); continue; }
      if (/^https?:/.test(href)) { if (href !== WEBSITE) bad.push(href); continue; }
      const [path, hash] = href.split("#");
      if (!PAGES.includes(path as (typeof PAGES)[number])) { bad.push(href); continue; }
      expect((await request.get(path!)).status(), href).toBe(200);
      if (hash && !legacyOnly.has(href) && !ids[path!]!.has(hash)) bad.push(href);
    }
    expect(bad).toEqual([]);
  });

  for (const route of ["home", "services", "team", "contact"] as const) {
    test(`${route} page: the same links, in the same order and with the same text, as the static page`, async ({ page, browser }, info) => {
      test.skip(info.project.name !== "chromium-1440", "the links are the same at every width");
      const list = (p: Page) =>
        p.locator("body a[href]").evaluateAll((els) =>
          els.map((e) => ({ href: e.getAttribute("href")!, text: (e.textContent ?? "").replace(/\s+/g, " ").trim(), target: e.getAttribute("target"), rel: e.getAttribute("rel") })),
        );
      const staticPage = await browser.newPage();
      await openStatic(staticPage, route);
      let expected = (await list(staticPage)).map((l) => ({ ...l, href: migrated(l.href) }));
      await staticPage.close();
      if (route === "contact") {
        // UI Update 20: in the Contact Us content the Email button comes first (beside the company
        // name), then the email address as a link (new) and the website link (Business Inquiry column).
        const site = expected.findIndex((l) => l.href === "https://www.360fivegroup.com");
        const button = expected[site + 1]!;
        expect(button).toMatchObject({ href: EMAIL, text: "Email" });
        expected = [...expected.slice(0, site), button, { href: EMAIL, text: "md@360fivegroup.com", target: null, rel: null }, expected[site]!, ...expected.slice(site + 2)];
      }
      await page.goto(PAGE_OF[route]!);
      expect(await list(page)).toEqual(expected);
    });
  }
});

test.describe("anchors land below the sticky header after a client-side page change", () => {
  test("each service from the Services menu on another page", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium-1440" && info.project.name !== "chromium-390", "one desktop and one phone width");
    test.setTimeout(120_000);
    for (const s of SERVICES) {
      await page.goto("/contact/");
      await page.waitForLoadState("networkidle");
      await openPhoneMenu(page);
      await nav(page).locator("summary").click();
      await nav(page).locator(`details a[href="/services/#${s.key}"]`).filter({ visible: true }).click();
      await page.waitForURL((u) => u.pathname === "/services/" && u.hash === `#${s.key}`);
      await settle(page);
      expect(await atSection(page, `#${s.key}`)).toBe("ok");
    }
  });
});

test.describe("browser Back and Forward, compared with the static site", () => {
  test("every history step shows the same page at the same scroll position as on the static site", async ({ page, browser }, info) => {
    test.skip(info.project.name !== "chromium-1440" && info.project.name !== "chromium-390", "one desktop and one phone width");
    test.setTimeout(120_000);
    const staticHref = (href: string) => ({ "/services/": "#services", "/team/": "#team", "/contact/": "#contact", "/#about": "#about" })[href] ?? href.replace("/services/", "");
    const visit = async (p: Page, base: string, href: (h: string) => string) => {
      const where = async () => {
        await settle(p);
        return p.evaluate((services) => {
          const hash = location.hash.replace(/^#(home|services|team|contact)$/, "");
          // UI Update 18 changed the Services page's sections, so at a service's address the place
          // where its section starts in the window is compared, not the scroll distance.
          const key = hash.slice(1);
          if (services.includes(key)) {
            const el = document.getElementById(key) ?? document.getElementById(`svc-${key}`);
            return { hash, sectionTop: Math.round(el!.getBoundingClientRect().top) };
          }
          return { hash, y: Math.round(scrollY) };
        }, SERVICES.map((s) => s.key as string));
      };
      const click = async (sel: string) => p.locator(sel).filter({ visible: true }).first().click();
      const menu = async () => {
        const t = p.locator('button[aria-controls="nav"]');
        if ((await t.isVisible()) && (await t.getAttribute("aria-expanded")) === "false") {
          await t.click();
          await p.waitForTimeout(300); // UI Update 09: the phone menu slides in over .18s
        }
      };
      const steps: Array<{ hash: string; y?: number; sectionTop?: number }> = [];
      await p.goto(base);
      await p.waitForLoadState("networkidle");
      await settle(p);
      await click(`main a[href="${href("/services/")}"]`);
      steps.push(await where());
      await menu();
      await click("nav summary");
      await click(`nav details a[href="${href("/services/#gateway-to-india")}"]`);
      steps.push(await where());
      await menu();
      await click(`nav > a[href="${href("/team/")}"]`);
      steps.push(await where());
      await revealFooter(p);
      await click(`footer a[href="${href("/#about")}"]`);
      steps.push(await where());
      await click(`main a[href="${href("/services/#cfo-advisory")}"]`);
      steps.push(await where());
      await click(`main a[href="${href("/contact/")}"]`);
      steps.push(await where());
      for (let i = 0; i < 6; i++) {
        await p.goBack();
        steps.push(await where());
      }
      for (let i = 0; i < 3; i++) {
        await p.goForward();
        steps.push(await where());
      }
      return steps;
    };
    const staticPage = await browser.newPage({ viewport: page.viewportSize() });
    await applyApprovedChanges(staticPage);
    const expected = await visit(staticPage, STATIC_URL + "/", staticHref);
    await staticPage.close();
    const steps = await visit(page, "/", (h) => h);
    expect(steps).toEqual(expected);
  });
});

test.describe("content and assets: nothing approved is lost", () => {
  for (const route of ["home", "services", "team", "contact"] as const) {
    test(`${route} page: the same visible text, Word paragraph numbers, images, backgrounds and icons as the static page`, async ({ page, browser, request }, info) => {
      test.skip(info.project.name !== "chromium-1440" && info.project.name !== "chromium-390", "one desktop and one phone width");
      const read = (p: Page) =>
        p.evaluate(() => {
          const name = (u: string) => u.split("/").pop()!.split("?")[0]!;
          const all = [...document.querySelectorAll("body *")];
          const backgrounds = all.flatMap((e) =>
            ["", "::before", "::after"].flatMap((pseudo) => [...getComputedStyle(e, pseudo || null).backgroundImage.matchAll(/url\("?([^")]+)"?\)/g)].map((m) => m[1]!)),
          );
          // UI Update 13: the partner cards show country and name on separate lines and keep the approved
          // text whole for screen readers. The list is compared by that approved text, one partner per
          // line, on both sites (static: the numbered list).
          let text = document.body.innerText;
          // Carousel chrome (approved existing label and decorative cursor) is separate from the Word content.
          const carousel = document.querySelector("[data-services-carousel]");
          if (carousel instanceof HTMLElement) {
            const approved = [...carousel.querySelectorAll<HTMLElement>("[data-service-card]")].map(card => card.innerText).join("\n");
            text = text.replace(carousel.innerText, approved);
          }
          const list = document.querySelector("[data-partner-grid]") ?? document.querySelector('main[data-page="team"] ol.details');
          if (list instanceof HTMLElement) {
            const approved = [...list.querySelectorAll("li")].map((li) => (li.querySelector("[data-source]") ?? li).textContent!.trim()).join("\n");
            text = text.replace(list.innerText, approved);
          }
          return {
            text: text.replace(/[ \t]+\n/g, "\n"),
            sources: [...document.querySelectorAll("[data-source]")].map((e) => e.getAttribute("data-source")),
            images: [...document.images].map((i) => ({ file: name(i.currentSrc || i.src), alt: i.alt, hidden: i.getAttribute("aria-hidden") })),
            backgrounds: [...new Set(backgrounds.map(name))].sort(),
            backgroundUrls: [...new Set(backgrounds)],
            imageUrls: [...document.images].map((i) => i.currentSrc || i.src),
            icons: [...document.querySelectorAll("svg")].map((s) => s.innerHTML.replace(/\s+/g, " ").trim()),
            emails: [...document.querySelectorAll('a[href^="mailto:"]')].map((a) => a.getAttribute("href")),
            contactDetails: (document.querySelector('main[data-page="contact"] > section:nth-of-type(2)') as HTMLElement | null)?.innerText.replace(/[ \t]+\n/g, "\n") ?? "",
          };
        });
      const staticPage = await browser.newPage({ viewport: page.viewportSize() });
      await openStatic(staticPage, route);
      await staticPage.evaluate(() => document.fonts.ready);
      const theirs = await read(staticPage);
      await staticPage.close();
      await page.goto(PAGE_OF[route]!);
      await page.evaluate(() => document.fonts.ready);
      const mine = await read(page);
      // UI Update 19: on the Services page each service heading shows the name only, without its
      // number ("1. Market Entry & Business Expansion" → "Market Entry & Business Expansion"). Exactly
      // those seven lines are expected without the number; every other word is the static page's.
      let expectedText = theirs.text;
      if (route === "services") {
        for (const s of SERVICES) {
          const line = `\n${s.heading}\n`;
          expect(expectedText.split(line).length - 1, s.heading).toBe(1);
          expectedText = expectedText.replace(line, `\n${s.name}\n`);
        }
      }
      if (route === "home") {
        // UI Update 23 redesigned the Expansion Roadmap (REDESIGNED.homeRoadmap): the six country names
        // are now shown below the paragraph, so they come after it in the text. Same words, same lines.
        const names = HOME_PRESENCE.roadmap.countries;
        const start = expectedText.indexOf(`\n${names[0]}\n`);
        const end = expectedText.indexOf(`\n${names.at(-1)}\n`, start) + names.at(-1)!.length + 1;
        expect(start).toBeGreaterThan(0);
        const block = expectedText.slice(start, end);
        expect(block.trim().split(/\n+/)).toEqual([...names]);
        expectedText = expectedText.slice(0, start) + expectedText.slice(end);
        const after = expectedText.indexOf(HOME_PRESENCE.roadmap.text.text) + HOME_PRESENCE.roadmap.text.text.length;
        expectedText = expectedText.slice(0, after) + block + expectedText.slice(after);
      }
      let expectedSources = theirs.sources;
      let expectedEmails = theirs.emails;
      if (route === "team") {
        const start = expectedText.indexOf(TEAM_LEADERSHIP.title.text) + TEAM_LEADERSHIP.title.text.length;
        const end = expectedText.indexOf(TEAM_PARTNERS.title.text, start);
        expect(end).toBeGreaterThan(start);
        const display = TEAM_LEADERSHIP_BANNERS.flatMap((m) => [m.name.text, m.role.text]).join("\n");
        expectedText = expectedText.slice(0, start) + "\n" + display + "\n" + expectedText.slice(end);
        const bios = new Set(TEAM_LEADERSHIP.members.flatMap((m) => m.bio.map((p) => String(p.source))));
        expectedSources = expectedSources.filter((source) => source === null || !bios.has(source));
      }
      if (route === "contact") {
        // UI Update 20 redesigned the Contact Us content (REDESIGNED.contactDetails): its text is
        // contact-details.spec.ts's to check, line by line. Here: every other word is the static
        // page's, every approved address line is still shown, the homepage statement (paragraph 6)
        // is added after the contact details, and the email address is now also a link.
        expect(expectedText.split(theirs.contactDetails).length - 1).toBe(1);
        expectedText = expectedText.replace(theirs.contactDetails, mine.contactDetails);
        for (const office of CONTACT_DETAILS.offices) for (const line of office.lines) for (const part of line.text.split("\n")) expect(mine.contactDetails).toContain(part.trim());
        expectedSources = [...theirs.sources.filter((s) => s !== "148" && s !== "149"), "148", "149", "6"];
        expectedEmails = [theirs.emails[0]!, ...theirs.emails];
      }
      // UI Update 23: the roadmap names now follow the paragraph, so the blank lines around them differ
      // on the homepage; every line of text, and their order, are still compared exactly.
      const lines = (t: string) => ((route === "home" || route === "services" || route === "team") ? t.replace(/\n{2,}/g, "\n") : t);
      expect(lines(mine.text)).toBe(lines(expectedText));
      expect(mine.sources).toEqual(expectedSources);
      const addedImages = ADDED_IMAGES[route] ?? [];
      const isAddedImage = (i: { file: string; alt: string }) => addedImages.some((a) => a.file === i.file && a.alt === i.alt);
      expect(mine.images.filter(isAddedImage)).toHaveLength(addedImages.length);
      expect(mine.images.filter((i) => !isAddedImage(i))).toEqual(theirs.images);
      const added = ADDED_BACKGROUNDS[route] ?? [];
      expect(mine.backgrounds).toEqual([...new Set([...theirs.backgrounds, ...added.map((a) => a.file)])].sort());
      // UI Update 09 added the four phone-menu icons to every page, UI Update 10 the two Vision and
      // Mission icons to the homepage (UI Update 15's Contact Us pins went with the cards in UI Update 20): exactly
      // these, as many times as listed and in this order; every other icon is the static page's.
      const addedIcons = [...ADDED_ICONS, ...(ADDED_PAGE_ICONS[route] ?? [])];
      const isAddedIcon = (html: string) => addedIcons.some((d) => html.startsWith(`<path d="${d}`));
      expect(mine.icons.filter(isAddedIcon).map((html) => addedIcons.find((d) => html.startsWith(`<path d="${d}`)))).toEqual(addedIcons);
      expect(mine.icons.filter((html) => !isAddedIcon(html))).toEqual(theirs.icons);
      expect(mine.emails).toEqual(expectedEmails);
      // Every picture, illustration, logo and background is byte-for-byte the approved file.
      const files = (urls: string[]) => new Map(urls.map((u) => [u.split("/").pop()!, u]));
      const staticFiles = files([...theirs.imageUrls, ...theirs.backgroundUrls, ...added.map((a) => STATIC_URL + a.staticPath)]);
      for (const [file, url] of files([...mine.imageUrls, ...mine.backgroundUrls])) {
        if (addedImages.some((a) => a.file === file)) continue; // new owner-supplied picture: no static file to compare
        if (added.some((a) => a.file === file && !a.staticPath)) continue; // new owner-supplied background (UI Update 21): checked in home-belief-values.spec.ts
        const [a, b] = [await request.get(url), await request.get(staticFiles.get(file)!)];
        expect(a.status(), file).toBe(200);
        expect(Buffer.compare(await a.body(), await b.body()), `${file} differs from the approved file`).toBe(0);
      }
    });
  }
});
