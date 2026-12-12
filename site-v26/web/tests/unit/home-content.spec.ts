import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { HOME_ABOUT, HOME_HERO, HOME_SERVICES } from "../../src/content/home";
import { SERVICES } from "../../src/content/services";

/* Homepage text must be the approved static site's, character for character, in the same element. */
const INDEX = readFileSync(path.resolve(__dirname, "../../../public/index.html"), "utf8");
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
