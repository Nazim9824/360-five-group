import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { HOME_ABOUT, HOME_BELIEF, HOME_HERO, HOME_PRESENCE, HOME_SERVICES, HOME_VALUES } from "../../src/data/home";
import { SERVICES } from "../../src/data/services";

/* Homepage text must be the approved static site's, character for character, in the same element. */
const INDEX = readFileSync(path.resolve(__dirname, "../reference/static-site/index.html"), "utf8");
const home = INDEX.slice(INDEX.indexOf('<template id="page-home">'), INDEX.indexOf("</template>", INDEX.indexOf('<template id="page-home">')));
const hero = home.slice(home.indexOf('<section class="hx-hero">'), home.indexOf("</section>", home.indexOf('<section class="hx-hero">')));
const decode = (html: string) => html.replace(/&amp;/g, "&");

test("hero: label, title, introduction and buttons match the static hero exactly", () => {
  expect(hero.length).toBeGreaterThan(100);
  expect(hero).toContain(`<p class="hx-eyebrow">${HOME_HERO.eyebrow}</p>`);
  expect(decode(hero)).toContain(
    `<h1 data-source="${HOME_HERO.title.source}">${HOME_HERO.title.text}<span>${HOME_HERO.title.highlight}</span></h1>`,
  );
  expect(hero).toContain(`<p data-source="${HOME_HERO.lede.source}" class="hx-lede">${HOME_HERO.lede.text}</p>`);
  const buttons = [...hero.matchAll(/<a class="hx-btn hx-btn-(primary|secondary)" href="#([a-z]+)">([^<]+?) <svg/g)].map((m) => ({
    label: m[3],
    href: `/${m[2]}/`,
    variant: m[1] === "primary" ? "light" : "outline-light",
  }));
  expect(buttons).toEqual(HOME_HERO.actions.map((a) => ({ label: a.label, href: a.href, variant: a.variant })));
});

test("About Us: title, paragraphs and promise match the static section exactly", () => {
  const start = home.indexOf('<section class="hx-section hx-about" id="about">');
  expect(start).toBeGreaterThan(-1);
  const about = home.slice(start, home.indexOf("</section>", start));
  expect(about).toContain(`<h2>${HOME_ABOUT.title}</h2>`);
  const paragraphs = [...about.matchAll(/<p data-source="(\d+)">([^<]+)<\/p>/g)].map((m) => ({ source: Number(m[1]), text: m[2] }));
  expect(paragraphs).toEqual(HOME_ABOUT.paragraphs.map((p) => ({ source: p.source, text: p.text })));
  expect(about).toContain(`<aside class="hx-about-card">`);
  expect(about).toContain(`<p data-source="${HOME_ABOUT.promise.source}" class="hx-promise">${HOME_ABOUT.promise.text}</p>`);
  expect(HOME_ABOUT.id).toBe("about");
});

test("Services: title and the seven cards (names, order, links, illustrations) match the static section exactly", () => {
  const start = home.indexOf(`<section class="hx-section hx-services" id="${HOME_SERVICES.id}" aria-labelledby="${HOME_SERVICES.titleId}">`);
  expect(start).toBeGreaterThan(-1);
  const section = home.slice(start, home.indexOf("</section>", start));
  expect(section).toContain(`<h2 id="${HOME_SERVICES.titleId}">${HOME_SERVICES.title}</h2>`);
  const cards = [...section.matchAll(/<a class="hx-svc-card" href="#([a-z-]+)">.*?<span class="hx-svc-name">([^<]+)<\/span>.*?<img class="hx-svc-art" src="assets\/services-3d\/([a-z-]+)\.webp" alt="" width="(\d+)" height="(\d+)"/g)].map(
    (m) => ({ key: m[1], name: decode(m[2]!), image: m[3], width: Number(m[4]), height: Number(m[5]) }),
  );
  expect(cards).toEqual(SERVICES.map((s) => ({ key: s.key, name: s.name, image: s.key, ...HOME_SERVICES.image })));
});

test("Regional Presence and Roadmap: title, introduction, three cards with exact addresses, six countries, text", () => {
  const start = home.indexOf(`<section class="hx-section hx-presence" id="${HOME_PRESENCE.id}">`);
  expect(start).toBeGreaterThan(-1);
  const section = home.slice(start, home.indexOf("</section>", start));
  const unescape = (v: string) => v.replace(/&#10;/g, "\n").replace(/&amp;/g, "&");
  expect(section).toContain(`<h2 data-source="${HOME_PRESENCE.title.source}">${HOME_PRESENCE.title.text}</h2>`);
  expect(section).toContain(`<p data-source="${HOME_PRESENCE.intro.source}">${HOME_PRESENCE.intro.text}</p>`);
  expect(section).toContain(`role="group" aria-label="${HOME_PRESENCE.groupLabel}"`);
  const cards = [...section.matchAll(/data-country="([^"]+)" data-address="([^"]+)" aria-pressed="false"><small>([^<]+)<\/small><strong>([^<]+)<\/strong>/g)].map((m) => ({
    country: m[1],
    label: m[3],
    name: m[4],
    address: unescape(m[2]!),
  }));
  expect(cards).toEqual(HOME_PRESENCE.countries.map((c) => ({ country: c.country, label: c.label, name: c.name, address: c.address })));
  expect(section).toContain(`<div aria-live="polite"><div id="${HOME_PRESENCE.infoId}" class="hx-country-info" hidden></div></div>`);
  expect(section).toContain(`<p class="hx-eyebrow">${HOME_PRESENCE.roadmap.eyebrow}</p>`);
  const chips = section.slice(section.indexOf(`<ul class="hx-chips" aria-label="${HOME_PRESENCE.roadmap.label}">`));
  expect([...chips.slice(0, chips.indexOf("</ul>")).matchAll(/<li>([^<]+)<\/li>/g)].map((m) => m[1])).toEqual([...HOME_PRESENCE.roadmap.countries]);
  expect(section).toContain(`<p data-source="${HOME_PRESENCE.roadmap.text.source}">${HOME_PRESENCE.roadmap.text.text}</p>`);
});

test("Vision and Mission: titles and texts match the static section exactly", () => {
  const start = home.indexOf('<section class="hx-section hx-belief">');
  expect(start).toBeGreaterThan(-1);
  const section = home.slice(start, home.indexOf("</section>", start));
  const [vision, mission] = HOME_BELIEF.cards;
  expect(section).toContain(
    `<article class="hx-card hx-card-vision">\n      <h2>${vision.title}</h2>\n      <p class="section-statement" data-source="${vision.text.source}">${vision.text.text}</p>\n    </article>`,
  );
  expect(section).toContain(
    `<article class="hx-card hx-card-mission">\n      <h2>${mission.title}</h2>\n      <p data-source="${mission.text.source}">${mission.text.text}</p>\n    </article>`,
  );
  expect(section.match(/<article/g)?.length).toBe(2);
  // UI Update 21: both cards are white on the red pixel background (the colours are checked in
  // home-belief-values.spec.ts); the content file holds only their text, in the static order.
  expect(HOME_BELIEF.cards.map((c) => c.key)).toEqual(["vision", "mission"]);
});

test("Core Values: title and the three values (illustrations, titles, texts, order) match the static section exactly", () => {
  const start = home.indexOf('<section class="hx-section hx-values">');
  expect(start).toBeGreaterThan(-1);
  const section = home.slice(start, home.indexOf("</section>", start));
  expect(section).toContain(`<h2 data-source="${HOME_VALUES.title.source}">${HOME_VALUES.title.text}</h2>`);
  const values = [
    ...section.matchAll(/<article class="hx-value" data-source="(\d+)"><img class="hx-value-motif" src="([^"]+)" alt="" width="100" height="100"\/><h3>([^<]+)<\/h3><p>([^<]+)<\/p><\/article>/g),
  ].map((m) => ({ source: Number(m[1]), motif: `/${m[2]}`, title: m[3], text: m[4] }));
  expect(values).toEqual(HOME_VALUES.values.map((v) => ({ ...v })));
});

test("the homepage has the six approved sections in the static order", () => {
  const order = [...home.matchAll(/<section class="([^"]+)"/g)].map((m) => m[1]);
  expect(order).toEqual(["hx-hero", "hx-section hx-about", "hx-section hx-services", "hx-section hx-presence", "hx-section hx-belief", "hx-section hx-values"]);
});
