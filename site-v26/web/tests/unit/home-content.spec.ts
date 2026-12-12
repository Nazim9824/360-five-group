import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { HOME_HERO } from "../../src/content/home";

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
