import { SERVICE_KEYS, pagePath } from "@/lib/routes";

/**
 * The static site used hash addresses (/#services, /#market-entry, …).
 * Browsers never send the #part to the server, so every old link arrives at "/".
 * This table maps each old hash to its new address. It mirrors ROUTES in
 * frontend/tests/reference/static-site/app.js, including the redirects kept there for older versions.
 *
 * `null` means "real anchor on the Home page: leave it alone".
 */
const LEGACY_HASHES: Readonly<Record<string, string | null>> = {
  home: pagePath("home"),
  services: pagePath("services"),
  team: pagePath("team"),
  contact: pagePath("contact"),
  about: null, // #about is a section on the new Home page
  "regional-stage": null, // section on the new Home page
  ...Object.fromEntries(SERVICE_KEYS.map((key) => [key, `/services/#${key}`])),
  // Pages removed in earlier versions (kept as redirects in app.js)
  presence: "/#regional-stage",
  "regional-presence": "/#regional-stage",
  privacy: pagePath("home"), // until a Privacy Policy page exists
  terms: pagePath("home"), // until Terms of Use exist
};

/**
 * Returns the new address for an old hash link opened on "/", or null when the
 * visitor should stay where they are (no hash, a real Home anchor, or an unknown hash,
 * which the static site also left on Home).
 */
export function resolveLegacyHash(hash: string): string | null {
  const key = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!key || !Object.hasOwn(LEGACY_HASHES, key)) return null;
  return LEGACY_HASHES[key] ?? null;
}

export const LEGACY_HASH_KEYS = Object.keys(LEGACY_HASHES);
