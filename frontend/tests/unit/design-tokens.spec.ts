import { expect, test } from "@playwright/test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { COLOUR_GROUPS, RADIUS_TOKENS, SPACE_TOKENS } from "../../src/components/design-system/token-list";

/*
 * Guards for "no new design styles": every colour, length and breakpoint in the design
 * system's CSS must already exist in the approved static stylesheet.
 * The reference page's own layout styles (components/design-system/) are excluded: they
 * are documentation, not website design.
 */
const WEB = path.resolve(__dirname, "../..");
const STATIC_CSS = readFileSync(path.resolve(WEB, "tests/reference/static-site/styles.css"), "utf8");
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full) : [full];
  });
const DS_CSS = [
  path.join(WEB, "src/styles/tokens.css"),
  path.join(WEB, "src/styles/base.css"),
  ...files(path.join(WEB, "src/components")).filter((f) => f.endsWith(".css") && !f.includes(`${path.sep}design-system${path.sep}`)),
];
const stripComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const norm = (v: string) => v.toLowerCase().replace(/\s+/g, "");

const COLOUR = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi;
const LENGTH = /(?<![\w#.-])-?\d*\.?\d+(?:px|em|rem|vw|vh|svh|dvh|ch|fr)\b/g;
const MEDIA = /@media\s*([^{]+)\{/g;

// Owner-approved banner sizing and media values, scoped to this one stylesheet.
const leadershipApproved = new Set(["3.05vw","54px","-.035em","1.1vw","1.15vw","5.15vw","(max-width:800px)","(min-width:1024px)and(prefers-reduced-motion:no-preference)"]);
const isLeadershipApproved = (entry: string) => {
  const [file, value] = entry.split(": ");
  return file === "TeamLeadership.module.css" && leadershipApproved.has(norm(value!));
};

const approved = (re: RegExp) => new Set([...stripComments(STATIC_CSS).matchAll(re)].map((m) => norm(m[1] ?? m[0])));

test("design-system CSS uses only colours from the approved stylesheet", () => {
  const ok = approved(COLOUR);
  const unknown = DS_CSS.flatMap((f) => [...stripComments(readFileSync(f, "utf8")).matchAll(COLOUR)].map((m) => `${path.basename(f)}: ${m[0]}`)).filter(
    (entry) => !ok.has(norm(entry.split(": ")[1]!)) && !isLeadershipApproved(entry),
  );
  expect(unknown).toEqual([]);
});

test("design-system CSS uses only sizes from the approved stylesheet", () => {
  const ok = approved(LENGTH);
  const unknown = DS_CSS.flatMap((f) => [...stripComments(readFileSync(f, "utf8")).matchAll(LENGTH)].map((m) => `${path.basename(f)}: ${m[0]}`)).filter(
    (entry) => !ok.has(norm(entry.split(": ")[1]!)) && !isLeadershipApproved(entry),
  );
  expect(unknown).toEqual([]);
});

test("design-system CSS changes layout only at the approved breakpoints", () => {
  const ok = approved(MEDIA);
  const unknown = DS_CSS.flatMap((f) => [...stripComments(readFileSync(f, "utf8")).matchAll(MEDIA)].map((m) => `${path.basename(f)}: ${norm(m[1]!)}`)).filter(
    (entry) => !ok.has(entry.split(": ")[1]!) && !isLeadershipApproved(entry),
  );
  expect(unknown).toEqual([]);
});

test("the static site's custom properties keep their approved values", () => {
  const tokens = readFileSync(path.join(WEB, "src/styles/tokens.css"), "utf8");
  for (const [name] of [...stripComments(STATIC_CSS).matchAll(/(--(?:type|leading|space|ink|muted|line|paper|mist|charcoal|black|accent|radius|shadow|content|hx)[\w-]*)\s*:/g)]) {
    const decl = (css: string) => [...stripComments(css).matchAll(new RegExp(`${name}\\s*:([^;]+);`, "g"))].map((m) => norm(m[1]!));
    expect(decl(tokens), name).toEqual(decl(STATIC_CSS));
  }
});

test("the reference page lists token values exactly as tokens.css defines them", () => {
  const tokens = stripComments(readFileSync(path.join(WEB, "src/styles/tokens.css"), "utf8"));
  const value = (name: string) => tokens.match(new RegExp(`${name}\\s*:([^;]+);`))?.[1]?.trim();
  const listed: Array<readonly [string, string]> = [
    ...COLOUR_GROUPS.flatMap((g): ReadonlyArray<readonly [string, string]> => g.tokens),
    ...SPACE_TOKENS,
    ...RADIUS_TOKENS,
  ];
  for (const [name, shown] of listed) {
    const actual = value(name);
    expect(actual, name).toBeDefined();
    const resolved = actual!.startsWith("var(") ? value(actual!.slice(4, -1)) : actual;
    expect(norm(resolved!), name).toBe(norm(shown));
  }
});
