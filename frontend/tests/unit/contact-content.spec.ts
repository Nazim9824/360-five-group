import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { CONTACT_DETAILS, CONTACT_HERO } from "../../src/data/contact-page";

/* Contact Us page text must be the approved static site's, character for character, in the same element. */
const INDEX = readFileSync(path.resolve(__dirname, "../reference/static-site/index.html"), "utf8");
const start = INDEX.indexOf('<template id="page-contact">');
const page = INDEX.slice(start, INDEX.indexOf("</template>", start));
const decode = (html: string) => html.replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
const paras = (html: string, tag = "p") =>
  [...html.matchAll(new RegExp(`<${tag} data-source="(\\d+)">([^<]*)</${tag}>`, "g"))].map((m) => ({ source: Number(m[1]), text: decode(m[2]!) }));
const plain = (list: readonly { source: number; text: string }[]) => list.map((p) => ({ source: p.source, text: p.text }));

test("header: title and introduction match the static page exactly", () => {
  expect(start).toBeGreaterThan(-1);
  const hero = page.slice(page.indexOf('<section class="page-hero">'), page.indexOf("</section>"));
  expect(hero).toContain(`<div class="accent"></div>\n<h1>${CONTACT_HERO.title.text}</h1>`);
  expect(paras(hero)).toEqual(plain(CONTACT_HERO.paragraphs));
});

test("company name and the three office addresses match the static page exactly, in order", () => {
  const s = page.indexOf('<section class="section ">');
  const sec = page.slice(s, page.indexOf("</section>", s));
  expect(paras(sec, "h2")).toEqual(plain([CONTACT_DETAILS.company]));
  const tiles = sec.slice(sec.indexOf('<div class="grid contact-addresses">'), sec.indexOf("</article></div>") + 16).split('<article class="tile">').slice(1);
  expect(tiles.length).toBe(CONTACT_DETAILS.offices.length);
  for (const [i, t] of tiles.entries()) {
    const o = CONTACT_DETAILS.offices[i]!;
    expect(paras(t, "h3")).toEqual(plain([o.title]));
    expect(paras(t)).toEqual(plain(o.lines));
  }
});

test("email, website link and Email button match the static page exactly", () => {
  const after = page.slice(page.indexOf("</article></div>"));
  const { email, website, action } = CONTACT_DETAILS;
  expect(website.text).toBe(website.prefix + website.label);
  expect(after).toContain(`<p data-source="${email.source}">${email.text}</p>`);
  expect(after).toContain(`<p data-source="${website.source}">${website.prefix}<a href="${website.href}" rel="noopener" target="_blank">${website.label}</a></p>`);
  expect(after).toContain(`<p><a class="btn" href="${action.href}">${action.label} <svg`);
  expect(action.href).toBe(`mailto:${email.text.replace("Email: ", "")}`);
});

test("the page has the header and details sections only, and no form", () => {
  expect([...page.matchAll(/<section class="([^"]+)"/g)].map((m) => m[1])).toEqual(["page-hero", "section "]);
  expect(page).not.toMatch(/<(form|input|textarea|select)\b/);
});
