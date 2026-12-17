import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { SERVICES } from "../../src/data/services";
import { SERVICE_DETAILS, SERVICES_CLOSE, SERVICES_HERO } from "../../src/data/services-page";

/* Services page text must be the approved static site's, character for character, in the same element. */
const INDEX = readFileSync(path.resolve(__dirname, "../reference/static-site/index.html"), "utf8");
const start = INDEX.indexOf('<template id="page-services">');
const page = INDEX.slice(start, INDEX.indexOf("</template>", start));
const decode = (html: string) => html.replace(/&amp;/g, "&");

test("banner: title and introduction match the static page exactly", () => {
  expect(start).toBeGreaterThan(-1);
  expect(page).toContain(`<h1 data-source="${SERVICES_HERO.title.source}">${SERVICES_HERO.title.text}</h1>`);
  expect(page).toContain(`<p data-source="${SERVICES_HERO.lede.source}">${SERVICES_HERO.lede.text}</p>`);
});

test("the seven services: order, headings, paragraphs, lists and background pattern match the static page exactly", () => {
  const sections = [...page.matchAll(/<section class="section (soft )?service-full" id="svc-([a-z-]+)"><div class="wrap">\n<h2 data-source="(\d+)">([^<]+)<\/h2><div class="details">([\s\S]*?)<\/div><\/div><\/section>/g)];
  expect(sections.map((m) => m[2])).toEqual(SERVICES.map((s) => s.key));
  expect(SERVICE_DETAILS.map((d) => d.key)).toEqual(SERVICES.map((s) => s.key));
  for (const [i, m] of sections.entries()) {
    const service = SERVICES[i]!;
    const detail = SERVICE_DETAILS[i]!;
    expect(Boolean(m[1]), `${service.key} soft`).toBe(i % 2 === 1);
    expect({ source: Number(m[3]), heading: decode(m[4]!) }).toEqual({ source: service.source, heading: service.heading });
    const body = m[5]!;
    const ul = body.indexOf("<ul>");
    const para = (html: string) => [...html.matchAll(/<p data-source="(\d+)">([^<]*)<\/p>/g)].map((p) => ({ source: Number(p[1]), text: decode(p[2]!) }));
    expect(para(body.slice(0, ul))).toEqual(detail.paragraphs.map((p) => ({ ...p })));
    const list = [...body.matchAll(/<li data-source="(\d+)">([^<]+)<\/li>/g)].map((l) => ({ source: Number(l[1]), text: decode(l[2]!) }));
    expect(list).toEqual(detail.list.map((l) => ({ ...l })));
    const after = para(body.slice(body.indexOf("</ul>")));
    expect(after).toEqual(detail.after ? [{ ...detail.after }] : []);
  }
});

test("closing call to action: text and button match the static page exactly (old #contact is now /contact/)", () => {
  expect(page).toContain(`<section class="section service-close"><div class="wrap"><div class="details">\n<p data-source="${SERVICES_CLOSE.lead.source}">${SERVICES_CLOSE.lead.text}</p><a class="btn" href="#contact">${SERVICES_CLOSE.action.label} <svg`);
  expect(SERVICES_CLOSE.action.href).toBe("/contact/");
});

test("the page has the banner, seven services and closing section, in that order, and nothing else", () => {
  expect([...page.matchAll(/<section class="([^"]+)"/g)].map((m) => m[1])).toEqual([
    "page-hero",
    ...SERVICES.map((_, i) => (i % 2 ? "section soft service-full" : "section service-full")),
    "section service-close",
  ]);
});
