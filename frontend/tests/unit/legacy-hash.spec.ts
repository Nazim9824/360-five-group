import { expect, test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { SERVICES } from "../../src/data/services";
import { LEGACY_HASH_KEYS, resolveLegacyHash } from "../../src/lib/legacy-hash";

test("old page hashes map to the new pages", () => {
  expect(resolveLegacyHash("#home")).toBe("/");
  expect(resolveLegacyHash("#services")).toBe("/services/");
  expect(resolveLegacyHash("#team")).toBe("/team/");
  expect(resolveLegacyHash("services")).toBe("/services/");
  expect(resolveLegacyHash("#contact")).toBe("/contact/");
});

test("old service hashes map to the Services page sections", () => {
  for (const s of SERVICES) expect(resolveLegacyHash(`#${s.key}`)).toBe(`/services/#${s.key}`);
});

test("redirects kept from earlier versions", () => {
  expect(resolveLegacyHash("#presence")).toBe("/#regional-stage");
  expect(resolveLegacyHash("#regional-presence")).toBe("/#regional-stage");
  expect(resolveLegacyHash("#privacy")).toBe("/");
  expect(resolveLegacyHash("#terms")).toBe("/");
});

test("real Home anchors, empty and unknown hashes are left alone", () => {
  for (const h of ["#about", "#regional-stage", "", "#", "#main", "#unknown", "#constructor", "#toString"]) {
    expect(resolveLegacyHash(h), h).toBeNull();
  }
});

test("every route of the static site's app.js is covered", () => {
  const appJs = readFileSync(path.resolve(__dirname, "../reference/static-site/app.js"), "utf8");
  const block = appJs.slice(appJs.indexOf("const ROUTES"), appJs.indexOf("};", appJs.indexOf("const ROUTES")));
  const keys = [...block.matchAll(/^\s+'?([a-z-]+)'?\s*:/gm)].map((m) => m[1]);
  expect(keys.length).toBe(16); // 4 pages, #about, 7 services, 4 kept redirects
  for (const key of keys) expect(LEGACY_HASH_KEYS, key).toContain(key);
});

test("the Cloudflare headers file keeps the site out of search engines", () => {
  const headers = readFileSync(path.resolve(__dirname, "../../public/_headers"), "utf8");
  expect(headers).toMatch(/^\/\*\n\s+X-Robots-Tag: noindex, nofollow/m);
  const exported = path.resolve(__dirname, "../../out/_headers");
  if (existsSync(exported)) expect(readFileSync(exported, "utf8")).toBe(headers);
});
