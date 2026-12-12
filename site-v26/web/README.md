# 360 Five Group website: Next.js foundation

This folder is the Next.js version of the 360 Five Group website (branch `work/nextjs-migration`).

**Status:** technical foundation only.
- Pages show plain **technical placeholders**. They are not designs.
- The approved website is still the static site in `../public/`. It stays unchanged, for visual comparison and rollback.
- The permanent static fallback is branch `work/v26-design` (baseline `5e550cfe8c773763bd95a5c60ddb2936edb0b8a1`).

Related documents:
- [`docs/cloudflare-preview.md`](docs/cloudflare-preview.md): future private preview on Cloudflare Pages (not set up yet).
- [`../docs/HANDOFF.md`](../docs/HANDOFF.md): the static site, its content rules and open items.
- [`../docs/content-compliance-report.md`](../docs/content-compliance-report.md): unresolved client-content questions. Keep them unchanged.

---

## Architecture

| Choice | What it means |
| --- | --- |
| **Next.js App Router, static export** (`output: "export"`) | `npm run build` writes plain HTML/CSS/JS files to `out/`. No Next.js server is needed; any static host can serve it. |
| **Trailing-slash routes** (`trailingSlash: true`) | `/services/` is served from `out/services/index.html`. `/services` redirects to `/services/`. |
| **React 19 + TypeScript (strict)** | Components in `src/`, type-checked with `strict` and `noUncheckedIndexedAccess`. |
| **Plain CSS, no Tailwind, no UI libraries** | The approved static site's CSS is carried over unchanged, section by section, so the migrated pages render pixel-identically. |
| **Design tokens as CSS custom properties** | `src/styles/tokens.css` holds the static site's `:root` tokens, unchanged. |
| **Self-hosted Inter Display** | Official rsms/inter v4.1 WOFF2 files in `public/fonts/`, declared in `src/styles/fonts.css`. No Google Fonts; no dependence on fonts installed on the visitor's computer. |
| **Content as typed data** | Approved text lives in `src/content/`, copied character-for-character from the static site. Each item keeps its Word paragraph number. |
| **Legacy hash links** | Old addresses such as `/#services` or `/#market-entry` are forwarded to the new pages (`src/lib/legacy-hash.ts`). |
| **Telemetry off** | All Next.js commands run through `scripts/run-next.mjs`, which sets `NEXT_TELEMETRY_DISABLED=1`. |

### Pages and how old links map

| Page | Address | Old static-site address |
| --- | --- | --- |
| Home | `/` | `/#home` |
| Services | `/services/` | `/#services` |
| Our Team | `/team/` | `/#team` |
| Contact Us | `/contact/` | `/#contact` |
| Service sections | `/services/#market-entry` … `/services/#management-consulting` | `/#market-entry` … |
| Regional Presence | `/#regional-stage` | `/#presence`, `/#regional-presence` |
| About Us | `/#about` | `/#about` (unchanged; a real anchor) |
| Privacy / Terms | `/` until those pages exist | `/#privacy`, `/#terms` |

How old links are forwarded:
- Browsers never send the `#…` part of an address to the server, so every old link arrives at `/`.
- `LegacyHashRedirect` (rendered on Home only) reads the hash and calls `location.replace()`. The old address therefore leaves no extra Back-button step.
- Unknown hashes stay on Home, as on the static site.

---

## Installation

Requirements:
- **Node.js 22** (22.13 or newer; `.nvmrc` / `.node-version` say `22`). Tested with 22.23.5.
- npm 10.

```bash
cd site-v26/web
```

```bash
npm ci
```

`npm ci` installs exactly what `package-lock.json` records. Always use it, rather than `npm install`, for a clean, reproducible installation.

For the browser tests on a new machine, install Playwright's Chromium once:

```bash
npx playwright install chromium
```

## Development commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server at http://localhost:3000 with live reload |
| `npm run build` | Production build and static export to `out/` |
| `npm run serve` | Serves `out/` at http://127.0.0.1:4310 like a static host (trailing-slash redirect, 404 page, noindex header) |
| `npm run typecheck` | Generates route types, then runs the TypeScript strict check |
| `npm run lint` | ESLint |
| `npm test` | Playwright tests (needs a build in `out/`) |
| `npm run verify` | Everything in order: typecheck, lint, build, tests |

## Production build and static export

```bash
npm run build
```

- Output: `out/`, which is ignored by Git. It holds `index.html`, `services/index.html`, `team/index.html`, `contact/index.html`, `404.html`, `robots.txt`, `_headers`, `fonts/`, `assets/` and `_next/`.
- `public/_headers` is copied to `out/_headers`. Cloudflare Pages reads it to send `X-Robots-Tag: noindex, nofollow` on every response. Other hosts ignore it.
- `robots.txt` disallows all crawlers, and every page carries `<meta name="robots" content="noindex, nofollow">`. **Change these only when launch is approved.**

---

## Dependency versions

All versions are pinned exactly in `package.json`, and the full tree is pinned in `package-lock.json`. All are stable releases: no canary, beta or release candidates.

| Package | Version | Notes |
| --- | --- | --- |
| next | 16.5.1 | Requires Node ≥ 20.9 |
| react, react-dom | 19.3.1 | The version Next 16.5.1's official template uses |
| typescript | 5.9.3 | **Do not upgrade to TypeScript 7**: typescript-eslint supports TypeScript below 6.1 |
| eslint | 10.17.0 | Current supported major version |
| @eslint/js | 10.0.1 | ESLint's recommended JavaScript rules |
| typescript-eslint | 8.75.0 | TypeScript rules; supports ESLint 10 |
| @next/eslint-plugin-next | 16.5.1 | Official Next.js rules (`core-web-vitals`) |
| eslint-plugin-react-hooks | 7.1.1 | Official React hooks rules; supports ESLint 10 |
| @playwright/test | 1.63.0 | Matches the Chromium preinstalled in the cloud environment used for development; Next requires ≥ 1.51.1 |
| @types/react, @types/react-dom, @types/node | 19.3.3, 19.3.0, 22.20.8 | Type definitions |

### ESLint: why not `eslint-config-next`

- Next.js's usual lint package, `eslint-config-next` 16.5.1, bundles three plugins: `eslint-plugin-react` 7.37.5, `eslint-plugin-import` 2.32.0 and `eslint-plugin-jsx-a11y` 6.10.2. Each declares support only up to **ESLint 9**.
- With ESLint 10, npm overrides that with warnings and `npm ls` reports the tree as invalid.
- ESLint 9 has no such warnings, but the ESLint team marks it as no longer supported.
- This project therefore uses only packages that officially support ESLint 10 (table above). `npm ls --all` passes with no warnings.
- **What is not included:** the accessibility lint rules of `eslint-plugin-jsx-a11y`, and the general rules of `eslint-plugin-react` (most of which TypeScript already enforces). The Playwright keyboard and focus tests cover accessibility until a release of those plugins supports ESLint 10.
- **When that happens,** switch back to `eslint-config-next` (or add the plugins) and check `npm ls --all` is clean.

### Updating dependencies

1. Check the new version on the npm registry: stable release, peer dependencies, Node requirement.
2. Update `package.json` (exact version), then run `npm install`.
3. Run `npm ls --all` (must exit cleanly), `npm audit` and `npm run verify`.
4. Commit `package.json` and `package-lock.json` together.

---

## Folder structure

```
site-v26/
├── public/                 ← approved static website (reference + fallback; do not edit here)
├── content/, docs/, tools/ ← Word source, handoff docs, 3D graphics tool (unchanged)
└── web/                    ← this Next.js project
    ├── package.json, package-lock.json, .nvmrc, .node-version
    ├── next.config.ts      ← static export, trailing slash, unoptimised images, telemetry-free scripts
    ├── tsconfig.json       ← strict TypeScript, "@/…" → src/
    ├── eslint.config.mjs   ← ESLint 10 flat config (see above)
    ├── playwright.config.ts← tests at 1440, 1024, 768, 390, 360 px against out/
    ├── scripts/
    │   ├── run-next.mjs    ← runs the Next CLI with telemetry disabled (all OSes)
    │   └── serve-out.mjs   ← dependency-free static server for out/
    ├── public/             ← copied as-is into out/
    │   ├── _headers        ← Cloudflare Pages headers (noindex)
    │   ├── assets/         ← the 16 static-site images, byte-identical
    │   └── fonts/          ← Inter Display WOFF2 (5 weights) + LICENSE.txt (SIL OFL 1.1)
    ├── src/
    │   ├── app/            ← App Router: layout.tsx, page.tsx (Home), services/, team/,
    │   │                     contact/, not-found.tsx, robots.ts
    │   ├── components/
    │   │   ├── layout/     ← SiteHeader, MainNav, SiteFooter, SkipLink
    │   │   ├── sections/   ← page sections (migrated later)
    │   │   ├── ui/         ← small shared pieces (CurrentYear; Button, ServiceCard later)
    │   │   ├── routing/    ← LegacyHashRedirect
    │   │   └── foundation/ ← TEMPORARY technical placeholders: delete after migration
    │   ├── content/        ← approved text as typed data (site.ts, services.ts)
    │   ├── lib/            ← routes.ts, legacy-hash.ts, metadata.ts
    │   └── styles/         ← fonts.css, tokens.css, base.css, foundation.css (temporary)
    ├── tests/
    │   ├── unit/           ← logic tests (legacy hash table, headers file)
    │   └── e2e/            ← browser tests: routing, anchors, legacy links, fonts, quality, assets
    └── docs/
        └── cloudflare-preview.md
```

### Where things go during the migration

- **A section of the static site** goes in `src/components/sections/`.
  - Keep the same HTML elements and class names.
  - Text comes from `src/content/`.
  - Carry its CSS over from `../public/styles.css` unchanged.
- **Approved text** goes in `src/content/`, copied from `../public/index.html`. Do not reword, correct or invent. Keep spellings and placeholders as they are.
- **Images** go in `public/assets/`, at the same paths as in the static site.
- **Tokens:** use the existing names in `tokens.css`. Do not rename or consolidate tokens until every page is migrated and screenshot-verified.

---

## Testing

```bash
npm run verify
```

| Suite | Checks |
| --- | --- |
| `tests/unit/legacy-hash.spec.ts` | Every old hash maps correctly. Every route in the static site's `app.js` is covered. `_headers` keeps noindex. |
| `tests/e2e/routing.spec.ts` | Direct access and refresh on every route, header navigation without full reloads, Back/Forward, trailing-slash redirects, 404 page, noindex (header, meta tag, robots.txt) |
| `tests/e2e/anchors.spec.ts` | Service anchors, cross-page footer anchors, all old hash links, no extra history step |
| `tests/e2e/fonts.spec.ts` | Chrome draws headings, text and links with the **self-hosted** Inter Display (web font, not a system font). No Google Fonts. Only Regular/Medium/SemiBold preloaded. Licence published. |
| `tests/e2e/quality.spec.ts` | No console errors, failed requests or horizontal overflow; skip link and Tab order with visible focus; 44px touch targets |
| `tests/e2e/assets.spec.ts` | All 16 static-site images served byte-identical |

The e2e suites run at **1440, 1024, 768, 390 and 360 px**.

**Visual comparison (from the first migrated section on):** take screenshots of the static site (`../public/`) and of the Next.js export at the same five widths, and compare them. A section is only accepted when they match.

---

## Rollback procedure

- **Permanent fallback:** branch `work/v26-design` (commit `5e550cf`) is never changed by the migration. It can be served exactly as before.
- **Migration checkpoints:** every approved stage is a commit on `work/nextjs-migration`, plus a local tag `checkpoint/nextjs-…`. To return to a checkpoint, check out that commit or tag. Never rewrite pushed history: undo with `git revert`.
- **Isolation:** all migration work lives in `site-v26/web/`. The static site in `site-v26/public/` is not modified. The tests check its images are unchanged; `git diff 5e550cf -- site-v26/public` must stay empty.
- **Previews:** see `docs/cloudflare-preview.md`, "Rollback and updates".

## Known limitations

- **Static export rules (by design).** No API routes, server actions, middleware/proxy, cookies, incremental regeneration, or Next.js-configured `redirects`/`rewrites`/`headers`. Headers come from `public/_headers` on Cloudflare Pages.
- **No contact form.** The static site has none either. A form would need a form service or server hosting, plus client-approved wording.
- **Images are not optimised by Next.js** (`images.unoptimized`). The static site's images are already hand-sized WebP.
- **404 page:** a static host must be set up to serve `404.html` for unknown addresses. Cloudflare Pages does this automatically (to confirm when the preview is set up); `scripts/serve-out.mjs` does it locally.
- **Copyright year:** the HTML carries the build year; the browser then shows the visitor's current year.
- **Placeholders:** header, footer, pages and 404 page are technical placeholders until each approved part is migrated. Delete `src/components/foundation/` and `src/styles/foundation.css` then.
- **ESLint coverage:** no jsx-a11y accessibility lint rules yet (see "Dependency versions").
- **Font files are large** (109–114 KB each; full character set). Subsetting to the characters the site needs is permitted by the licence and can be considered later.
- **The Claude artifact preview cannot host this site.** It refuses the `_next/` folder that every Next.js export uses. The planned private preview is Cloudflare Pages with Cloudflare Access.
