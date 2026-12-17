import { expect, test } from "@playwright/test";
import { ROUTES, renderedFonts } from "./helpers";

const BODY_TEXT: Record<string, string> = { "/": "#about p", "/services/": "#market-entry p", "/team/": "main article p", "/contact/": "main address span" };

test.describe("Inter Display web font", () => {
  test("headings, text and links are drawn with the self-hosted Inter Display files", async ({ page }) => {
    const fontRequests: string[] = [];
    page.on("request", (r) => {
      if (r.resourceType() === "font" || /fonts\.(googleapis|gstatic)\.com/.test(r.url())) fontRequests.push(r.url());
    });
    for (const route of ROUTES) {
      await page.goto(route.path);
      await page.evaluate(() => document.fonts.ready);
      const fonts = [
        ...(await renderedFonts(page, "h1")),
        // Body text: on migrated pages a real paragraph (Home: About Us; Services: the first service; Our Team: a biography);
        // the other pages still show the placeholder notice.
        ...(await renderedFonts(page, BODY_TEXT[route.path] ?? ".fdn-notice")),
        ...(await renderedFonts(page, 'nav[aria-label="Main navigation"] a')),
        // The main navigation is hidden on phones until opened; the footer link is always shown.
        ...(await renderedFonts(page, "body > footer a")),
      ];
      for (const f of fonts) {
        expect(f.name, `${route.path}: ${JSON.stringify(fonts)}`).toMatch(/^InterDisplay-(Regular|Medium|SemiBold|Bold|ExtraBold)$/);
        expect(f.webFont, `${route.path}: ${f.name} must come from the site, not the system`).toBe(true);
      }
    }
    expect(fontRequests.filter((u) => /googleapis|gstatic/.test(u))).toEqual([]);
    for (const u of fontRequests) expect(new URL(u).pathname).toMatch(/^\/fonts\/InterDisplay-[A-Za-z]+\.woff2$/);
  });

  test("only the three essential weights are preloaded", async ({ page }) => {
    await page.goto("/services/");
    const preloads = await page.locator('link[rel="preload"][as="font"]').evaluateAll((links) =>
      links.map((l) => new URL((l as HTMLLinkElement).href).pathname).sort(),
    );
    expect(preloads).toEqual([
      "/fonts/InterDisplay-Medium.woff2",
      "/fonts/InterDisplay-Regular.woff2",
      "/fonts/InterDisplay-SemiBold.woff2",
    ]);
  });

  test("font licence is published next to the fonts", async ({ request }) => {
    const licence = await request.get("/fonts/LICENSE.txt");
    expect(licence.status()).toBe(200);
    const text = await licence.text();
    expect(text).toContain("SIL OPEN FONT LICENSE Version 1.1");
    expect(text).toContain("The Inter Project Authors");
  });
});
