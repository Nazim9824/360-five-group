import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { FOOTER, HEADER, MEGA_MENU } from "../../src/data/navigation";
import { SERVICES } from "../../src/data/services";

/* The shared header, Services menu and footer show approved content only: every string must
   appear, character for character, inside the same part of the approved static site. */
const INDEX = readFileSync(path.resolve(__dirname, "../reference/static-site/index.html"), "utf8");
const decode = (html: string) => html.replace(/&amp;/g, "&").replace(/&copy;/g, "©");
const part = (start: RegExp, end: string) => {
  const from = INDEX.search(start);
  const to = INDEX.indexOf(end, from);
  expect(from, `${start} not found`).toBeGreaterThan(-1);
  return decode(INDEX.slice(from, to + end.length));
};
const STATIC_HEADER = part(/<header class="site-header"/, "</header>");
/** The phone-menu button's "Close menu" label is set by the static script, not the markup. */
const STATIC_SCRIPT = readFileSync(path.resolve(__dirname, "../reference/static-site/app.js"), "utf8");
const STATIC_FOOTER = part(/<footer class="site-footer"/, "</footer>");
/** Shown text only: comments (editable placeholders) and tags removed. */
const shown = (html: string) => html.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ");

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => (k === "href" || k === "key" ? [] : strings(v)));
  return [];
}

/** Static hash link → new page address (the migration's link mapping). */
const NEW_ADDRESS: Record<string, string> = {
  "#home": "/",
  "#about": "/#about",
  "#services": "/services/",
  "#team": "/team/",
  "#contact": "/contact/",
  "#privacy": "/#privacy",
  "#terms": "/#terms",
  ...Object.fromEntries(SERVICES.map((s) => [`#${s.key}`, `/services/#${s.key}`])),
};

test("every header and Services menu string is approved content from the static header", () => {
  const all = [...strings(HEADER), ...strings(MEGA_MENU)];
  expect(all.length).toBeGreaterThan(15);
  expect(all.filter((s) => !STATIC_HEADER.includes(s) && !STATIC_SCRIPT.includes(`'${s}'`))).toEqual([]);
  expect(STATIC_SCRIPT).toContain(`open ? '${HEADER.closeMenu}' : '${HEADER.openMenu}'`);
});

test("every footer string is approved content from the static footer", () => {
  const all = strings(FOOTER);
  expect(all.length).toBeGreaterThan(20);
  expect(all.filter((s) => !STATIC_FOOTER.includes(s))).toEqual([]);
});

test("Services menu cards: same seven names, same order, same addresses", () => {
  const cards = [...STATIC_HEADER.matchAll(/data-service="([^"]+)" href="([^"]+)"><span class="mega-card-name">([^<]+)</g)].map((m) => ({
    key: m[1],
    href: NEW_ADDRESS[m[2]!],
    name: m[3],
  }));
  expect(cards).toHaveLength(7);
  expect(MEGA_MENU.services.map((s) => ({ key: s.key, href: `/services/#${s.key}`, name: s.name }))).toEqual(cards);
});

test("footer links: same labels, same order, same destinations", () => {
  const quick = [...STATIC_FOOTER.matchAll(/<li><a href="(#[a-z-]+)">([^<]+)<\/a><\/li>/g)].map((m) => ({ label: m[2], href: NEW_ADDRESS[m[1]!] }));
  // Quick links come first, then the seven services, then the hidden legal links.
  expect(quick.slice(0, 4)).toEqual(FOOTER.quickLinks.links.map((l) => ({ label: l.label, href: l.href })));
  expect(quick.slice(4, 11)).toEqual(SERVICES.map((s) => ({ label: s.name, href: `/services/#${s.key}` })));
  expect(quick.slice(11)).toEqual(FOOTER.legal.map((l) => ({ label: l.label, href: l.href })));
  const presence = [...STATIC_FOOTER.matchAll(/<strong>([^<]+)<\/strong><small>([^<]+)<\/small>/g)].map((m) => ({ country: m[1], detail: m[2] }));
  expect(presence).toEqual(FOOTER.presence.places);
});

test("footer placeholders stay unpublished: no phone numbers, social links or UEN in the shown text", () => {
  const visible = shown(STATIC_FOOTER);
  for (const placeholder of ["+65", "+91", "+855", "EMAIL@", "LinkedIn", "UEN"]) expect(visible).not.toContain(placeholder);
  const source = readFileSync(path.resolve(__dirname, "../../src/components/layout/SiteFooter.tsx"), "utf8");
  // In the component they are kept in a comment only: nothing outside comments mentions them.
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  for (const placeholder of ["+65", "+91", "+855", "EMAIL@", "linkedin", "UEN"]) expect(code).not.toContain(placeholder);
});
