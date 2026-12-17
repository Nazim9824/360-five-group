import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { TEAM_HERO, TEAM_LEADERSHIP, TEAM_PARTNERS } from "../../src/data/team-page";

/* Our Team page text must be the approved static site's, character for character, in the same element. */
const INDEX = readFileSync(path.resolve(__dirname, "../reference/static-site/index.html"), "utf8");
const start = INDEX.indexOf('<template id="page-team">');
const page = INDEX.slice(start, INDEX.indexOf("</template>", start));
const decode = (html: string) => html.replace(/&amp;/g, "&").replace(/&#x27;/g, "'");
const paras = (html: string, tag = "p") =>
  [...html.matchAll(new RegExp(`<${tag} data-source="(\\d+)">([^<]*)</${tag}>`, "g"))].map((m) => ({ source: Number(m[1]), text: decode(m[2]!) }));
const plain = (list: readonly { source: number; text: string }[]) => list.map((p) => ({ source: p.source, text: p.text }));

test("header: title and three paragraphs match the static page exactly", () => {
  expect(start).toBeGreaterThan(-1);
  const hero = page.slice(page.indexOf('<section class="page-hero">'), page.indexOf("</section>"));
  expect(hero).toContain(`<div class="accent"></div>\n<h1 data-source="${TEAM_HERO.title.source}">${TEAM_HERO.title.text}</h1>`);
  expect(paras(hero)).toEqual(plain(TEAM_HERO.paragraphs));
});

test("Core Leadership Team: title, names, roles and biographies match the static page exactly, in order", () => {
  const s = page.indexOf('<section class="section ">');
  const lead = page.slice(s, page.indexOf("</section>", s));
  expect(lead).toContain(`<h2 data-source="${TEAM_LEADERSHIP.title.source}">${TEAM_LEADERSHIP.title.text}</h2>`);
  const articles = lead.split('<article class="bio">').slice(1);
  expect(articles.length).toBe(TEAM_LEADERSHIP.members.length);
  for (const [i, a] of articles.entries()) {
    const m = TEAM_LEADERSHIP.members[i]!;
    expect(a.startsWith('<div class="split"><div><div class="portrait" aria-hidden="true"></div>')).toBe(true);
    expect(paras(a, "h3")).toEqual([plain([m.name])[0]]);
    const [role, ...bio] = paras(a);
    expect(role).toEqual(plain([m.role])[0]);
    expect(bio).toEqual(plain(m.bio));
  }
});

test("Associate Partners: title, text and the eleven partners match the static page exactly, in order", () => {
  const s = page.indexOf('<section class="section soft">');
  const sec = page.slice(s, page.indexOf("</section>", s));
  expect(decode(sec)).toContain(`<h2 data-source="${TEAM_PARTNERS.title.source}">${TEAM_PARTNERS.title.text}</h2>`);
  expect(paras(sec)).toEqual(plain([...TEAM_PARTNERS.intro, TEAM_PARTNERS.closing]));
  expect(sec.indexOf('<ol class="details">')).toBeGreaterThan(sec.indexOf(`data-source="${TEAM_PARTNERS.intro[1].source}"`));
  expect(paras(sec, "li")).toEqual(plain(TEAM_PARTNERS.partners));
});

test("the page has the header, leadership and partners sections, in that order, and nothing else", () => {
  expect([...page.matchAll(/<section class="([^"]+)"/g)].map((m) => m[1])).toEqual(["page-hero", "section ", "section soft"]);
});
