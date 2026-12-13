# 360 Five Group website: Next.js foundation

This folder is the Next.js version of the 360 Five Group website (branch `work/nextjs-migration`).

**Status:** technical foundation + reusable design system + shared header, navigation and footer + the complete homepage (Hero, About Us, Services, Regional Presence, Vision and Mission, Core Values) + the complete Services, Our Team and Contact Us pages. All four website pages are migrated; only the 404 page is still a technical placeholder.
- The **shared header** (logo, main navigation, Services mega menu, phone menu), **footer** and **back-to-top** button are migrated: same look, text, links and behaviour as the approved static site, checked automatically against it (`tests/e2e/shared-chrome.spec.ts`).
- The **homepage Hero** (company label, heading, introduction, Services and Contact Us buttons, red-curves background) is migrated, checked automatically against the static site (`tests/e2e/home-hero.spec.ts`).
- The **homepage About Us** section (title, two paragraphs, promise statement in its side card) is migrated, checked the same way (`tests/e2e/home-about.spec.ts`).
- The **homepage Services** section (title and the seven service cards with their original 3D illustrations) is migrated, checked the same way (`tests/e2e/home-services.spec.ts`).
- The **homepage Regional Presence** section (title, introduction, the three country cards with their address panel, and Our Expansion Roadmap) is migrated, checked the same way (`tests/e2e/home-presence.spec.ts`). Only the country cards and address panel run in the browser (`CountrySelector`, a small client component); the rest is plain HTML from the build.
- The **homepage Vision and Mission** cards and **Our Core Values** band (with the three original illustrations) are migrated, checked the same way (`tests/e2e/home-belief-values.spec.ts`). The homepage is now complete: all six sections in the approved order, checked as a whole by `tests/e2e/home-page.spec.ts`.
- The **Services page** is migrated complete (`/services/`): the banner header, the seven services (numbered heading, lead sentence, paragraphs and numbered list) and the closing call to action, checked the same way (`tests/e2e/services-page.spec.ts`). Each service section has the id of its key, the address the menus and service cards use (`/services/#market-entry`); the static page used `svc-market-entry` internally, but its addresses were `#market-entry`, so no shared link changes.
- The **Our Team page** is migrated complete (`/team/`): the plain header with its accent line, Core Leadership Team (two biographies with the approved light-blue portrait placeholders; there are no photos) and Associate Partners & Regional Network (text and the eleven numbered partner cards, "Unknown" placeholders included), checked the same way (`tests/e2e/team-page.spec.ts`).
- The **Contact Us page** is migrated complete (`/contact/`): the banner header (approved Contact banner image), the company name, the three office address tiles (Singapore, India, Cambodia, with the approved line breaks, end spaces and spellings), the email text, the website link (opens in a new tab) and the Email button (`mailto:`, opens the visitor's mail app), checked the same way (`tests/e2e/contact-page.spec.ts`). The approved page has **no contact form**: nothing is submitted, sent or stored by the website.
- The design system (tokens and components, copied from the approved site) is ready: see [`docs/design-system.md`](docs/design-system.md). The whole homepage is built from it.
- The approved website is still the static site in `../public/`. It stays unchanged, for visual comparison and rollback.
- The permanent static fallback is branch `work/v26-design` (baseline `5e550cfe8c773763bd95a5c60ddb2936edb0b8a1`).

Related documents:
- [`docs/design-system.md`](docs/design-system.md): tokens, components, how they are tested, and the reference page `/design-system/`.
- [`docs/cloudflare-preview.md`](docs/cloudflare-preview.md): future private preview on Cloudflare Pages (not set up yet).
- [`../docs/HANDOFF.md`](../docs/HANDOFF.md): the static site, its content rules and open items.
- [`../docs/content-compliance-report.md`](../docs/content-compliance-report.md): unresolved client-content questions. Keep them unchanged.
- [`docs/pending-decisions.md`](docs/pending-decisions.md): decisions waiting for the owner (404 wording, portraits, partner placeholders, spellings, no form, hosting) and what to exclude before public release.
- [`docs/release-checklist.md`](docs/release-checklist.md): final migration audit results (content, visual, accessibility, performance, security), release blockers and launch-only tasks.

---

## Architecture

| Choice | What it means |
| --- | --- |
| **Next.js App Router, static export** (`output: "export"`) | `npm run build` writes plain HTML/CSS/JS files to `out/`. No Next.js server is needed; any static host can serve it. |
| **Trailing-slash routes** (`trailingSlash: true`) | `/services/` is served from `out/services/index.html`. `/services` redirects to `/services/`. |
| **React 19 + TypeScript (strict)** | Components in `src/`, type-checked with `strict` and `noUncheckedIndexedAccess`. |
| **Plain CSS Modules, no Tailwind, no UI libraries** | Each component has its own `.module.css`, with values copied from the approved static site's CSS, so the migrated pages render the same. |
| **Design tokens as CSS custom properties** | `src/styles/tokens.css` holds the static site's `:root` tokens unchanged (including their responsive values), plus design-system names for values the static site writes out by hand. |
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
- `HistoryScroll` (in the root layout) makes Back, Forward and refresh land like the static site: on the section in the address, otherwise at the top of the page.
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
| `node scripts/make-preview-snapshot.mjs` | After a build: writes a self-contained copy of the design-system page to `preview-snapshot/` (ignored by Git) for a private interactive preview. See `docs/design-system.md`, section 6. |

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
| @axe-core/playwright | 4.14.1 | Automated WCAG checks (bundles axe-core 4.14.1); requires Node ≥ 22.12; licence MPL-2.0 (development only, never shipped to visitors) |
| @playwright/test | 1.63.0 | Matches the Chromium preinstalled in the cloud environment used for development; Next requires ≥ 1.51.1 |
| @types/react, @types/react-dom, @types/node | 19.3.3, 19.3.0, 22.20.8 | Type definitions |

### ESLint: why not `eslint-config-next`

- Next.js's usual lint package, `eslint-config-next` 16.5.1, bundles three plugins: `eslint-plugin-react` 7.37.5, `eslint-plugin-import` 2.32.0 and `eslint-plugin-jsx-a11y` 6.10.2. Each declares support only up to **ESLint 9**.
- With ESLint 10, npm overrides that with warnings and `npm ls` reports the tree as invalid.
- ESLint 9 has no such warnings, but the ESLint team marks it as no longer supported.
- This project therefore uses only packages that officially support ESLint 10 (table above). `npm ls --all` passes with no warnings.
- **What is not included:** the accessibility lint rules of `eslint-plugin-jsx-a11y`, and the general rules of `eslint-plugin-react` (most of which TypeScript already enforces). Accessibility is checked in the browser instead: axe-core WCAG tests plus keyboard and focus tests (see "Accessibility").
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
    │   ├── serve-out.mjs   ← dependency-free static server for out/ (or --root ../public)
    │   └── make-preview-snapshot.mjs ← self-contained copy of a page for a private preview
    ├── public/             ← copied as-is into out/
    │   ├── _headers        ← Cloudflare Pages headers (noindex)
    │   ├── assets/         ← the 16 static-site images, byte-identical
    │   └── fonts/          ← Inter Display WOFF2 (5 weights) + LICENSE.txt (SIL OFL 1.1)
    ├── src/
    │   ├── app/            ← App Router: layout.tsx, page.tsx (Home), services/, team/,
    │   │                     contact/, not-found.tsx, robots.ts,
    │   │                     design-system/ (reference page: TEMPORARY, delete before launch)
    │   ├── components/
    │   │   ├── layout/     ← SiteHeader + MainNav (Services menu, phone menu), SiteFooter +
    │   │   │                 BackToTop, SkipLink (all migrated); Container, Section, Grid
    │   │   ├── sections/   ← page sections: home/HomeHero, home/HomeAbout, home/HomeServices, home/HomePresence + CountrySelector, home/HomeBelief, home/HomeValues, PageHero, services/ServiceDetail, services/ServicesClose, team/TeamMember, team/TeamLeadership, team/TeamPartners, contact/ContactDetails (all migrated)
    │   │   ├── ui/         ← design-system components: Heading, Text, Eyebrow, Button,
    │   │   │                 ButtonGroup, CtaPanel, Card, ServiceCard, PresenceCard, InfoPanel,
    │   │   │                 ChipList, NumberedList, InlineLink, icons; CurrentYear
    │   │   ├── design-system/ ← reference-page helpers only (TEMPORARY)
    │   │   ├── routing/    ← LegacyHashRedirect, HistoryScroll
    │   ├── content/        ← approved text as typed data (site.ts, services.ts, navigation.ts, home.ts;
    │   │                     design-system-samples.ts for the reference page)
    │   ├── lib/            ← routes.ts, legacy-hash.ts, metadata.ts, breakpoints.ts, cx.ts,
    │   │                     current-nav.ts, location-hash.ts
    │   └── styles/         ← fonts.css, tokens.css, base.css, foundation.css (temporary)
    ├── tests/
    │   ├── unit/           ← logic tests (legacy hash table, headers file, design tokens, sample
    │   │                     text, header and footer text)
    │   └── e2e/            ← browser tests: routing, anchors, legacy links, fonts, quality, assets,
    │                         accessibility, design system, shared header and footer
    └── docs/
        ├── design-system.md
        └── cloudflare-preview.md
```

### Where things go during the migration

- **A section of the static site** goes in `src/components/sections/`.
  - Build it from the design-system components and tokens (`docs/design-system.md`).
  - Keep the same HTML elements (headings, lists, links, buttons) and the same order.
  - Text comes from `src/content/`.
  - Any style not yet covered by a component: copy it from `../public/styles.css` unchanged, into the section's own `.module.css`.
- **Approved text** goes in `src/content/`, copied from `../public/index.html`. Do not reword, correct or invent. Keep spellings and placeholders as they are.
- **Images** go in `public/assets/`, at the same paths as in the static site.
- **Tokens:** use the existing names in `tokens.css`. Do not rename or consolidate tokens until every page is migrated and screenshot-verified. A new token must take its value from `../public/styles.css`; `tests/unit/design-tokens.spec.ts` enforces this.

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
| `tests/e2e/integration.spec.ts` | The four pages as one website: one visit by real clicks through every kind of link (hero, Services menu, header, footer, service cards, Contact Us buttons, logo, back-to-top) without a full reload, the Regional Presence selector after a page change, Back and Forward through it; Back/Forward positions compared step by step with the static site; refresh after client-side navigation; hidden Privacy/Terms links and their old addresses; keyboard use across pages; every link checked (real page and section, approved email and website) and compared in order with the static site; per page the same visible text, Word paragraph numbers, images, backgrounds, icons and email links as the static site, every picture byte-identical |
| `tests/e2e/fonts.spec.ts` | Chrome draws headings, text and links with the **self-hosted** Inter Display (web font, not a system font). No Google Fonts. Only Regular/Medium/SemiBold preloaded. Licence published. |
| `tests/e2e/quality.spec.ts` | No console errors, failed requests or horizontal overflow; skip link and Tab order with visible focus (phones: through the menu button); keyboard use of the Services menu; header targets at least 24×24 px (WCAG 2.5.8), phone-menu rows 44 px (Contact Us button 42 px, as on the static site) |
| `tests/e2e/assets.spec.ts` | All 16 static-site images served byte-identical |
| `tests/e2e/accessibility.spec.ts` | axe-core: every WCAG 2.0/2.1/2.2 level A and AA rule, on all pages and the 404 page. Fails on any violation; items axe cannot decide are attached to the report for manual review. |
| `tests/e2e/design-system.spec.ts` | Every component on `/design-system/` has the same computed styles as the matching element on the static site (served from `../public/` on port 4311), including hover and keyboard focus; keyboard use of presence cards; focus rings; touch targets; axe; no overflow or console errors |
| `tests/unit/design-tokens.spec.ts` | Every colour, length and breakpoint in the design-system CSS already exists in the static `styles.css`; the static tokens keep their values |
| `tests/unit/design-system-content.spec.ts` | Every sample text on the reference page appears word-for-word in the static `index.html` |
| `tests/e2e/shared-chrome.spec.ts` | Header, Services menu, phone menu and footer: the same computed styles **and** the same position and size (to 0.5 px) as the static site, closed and with each menu open, on all four pages; also at 1 px below, at and above every header and footer breakpoint (370, 600, 760, 900, 1023/1024, 1180). Hover and keyboard-focus states. Behaviour run step for step on both sites (Services menu by mouse, Enter and Space; Escape and focus return; phone-menu button and labels; menu scrolling; links close menus; current-page marking on every page and service address; skip link; back-to-top). axe with menus open; overflow; touch targets; decorative icons hidden; menu photos stay off |
| `tests/e2e/home-hero.spec.ts` | Homepage Hero: the same computed styles **and** the same position and size (to 0.5 px) as the static site for every part (section, background image, company label, heading, highlighted words, introduction, buttons, arrows), and the same number of text lines, at each test width; also at 1 px below, at and above every breakpoint that affects it (370, 430, 760, 1080) and at short and tall windows. Hover and keyboard-focus states. One h1, approved text, button links and clicks, background image served, no overflow or console errors. Shared helpers in `tests/e2e/static-compare.ts` |
| `tests/e2e/home-about.spec.ts` | Homepage About Us: the same computed styles and the same position and size (to 0.5 px) as the static site for the section, grid, text column, title, both paragraphs, promise card and promise, and the same number of text lines, at each test width and at 1 px below, at and above every breakpoint that affects it (370, 430, 760, 900, 1080). Approved text and Word numbers, side card as `<aside>`, section order, footer and old `/#about` links land on it, axe, no overflow |
| `tests/e2e/home-services.spec.ts` | Homepage Services: the same computed styles and the same position and size (to 0.5 px) as the static site for the section, title, grid and every part of all seven cards (item, card, name row, name, arrow, illustration), and the same name line breaks, at each test width and at 1 px below, at and above every breakpoint that affects it (370, 380, 430, 760, 1023/1024, 1080, 1199/1200). Hover and keyboard-focus states; Tab order; approved names, order and links, each card opening its service; illustrations byte-identical to the originals, fully loaded, not stretched; axe; nothing clipped; no overflow |
| `tests/e2e/home-presence.spec.ts` | Homepage Regional Presence and Roadmap: the same computed styles, position and size (to 0.5 px) and text lines as the static site for every part, with nothing selected and after selecting each country, at each test width and at 1 px below, at and above every breakpoint that affects it (370, 430, 760, 900, 1080). Hover and keyboard-focus states; selection by mouse, Enter and Space; the one address panel shows the selected address with its line breaks; Tab order; server HTML starts unselected and no errors while the page starts (hydration); old and section links; original card image; axe with and without a selection; nothing clipped; no overflow |
| `tests/e2e/home-belief-values.spec.ts` | Homepage Vision and Mission cards and Core Values band: the same computed styles, position and size (to 0.5 px), text and text lines as the static site for every part, at each test width and at 1 px below, at and above every breakpoint that affects them (370, 430, 760, 900, 1080). Approved text and order; the three illustrations are the original files and load; axe; nothing clipped (compared with the static site); no overflow |
| `tests/e2e/home-page.spec.ts` | The complete homepage: six sections in the static order with nothing else in the content; each section's position, size and background and the page height match the static site at every test width and around every breakpoint (320–1920 px); all shown text, every picture and the keyboard order are the same; no errors while starting and scrolling (hydration); moving within the page by the footer link and by old links; a visible focus ring on every link and button |
| `tests/e2e/services-page.spec.ts` | The complete Services page: the same computed styles, position and size (to 0.5 px), text and text lines as the static page for every part (banner, the seven services with every paragraph, list item and number, the closing panel and button) and the same page height, at each test width and at 1 px below, at and above every breakpoint (320–1920 px); button hover and focus; same banner image, keyboard order and section ids (`<key>` for the static `svc-<key>`); approved text; no errors while starting (hydration); direct service addresses land where the static page puts them; every homepage service card and Services menu link (also within the page) reaches its section; Contact Us opens Contact; visible focus; axe; nothing clipped; no overflow. One documented exception: the static script's switched-off reveal animation leaves `transition-property: none` on its sections |
| `tests/e2e/team-page.spec.ts` | The complete Our Team page: the same computed styles, position and size (to 0.5 px), text and text lines as the static page for every part (header and accent line, both biographies with portrait placeholders and their circles, partner text, the eleven cards and their numbers) and the same page height, at each test width and at 1 px below, at and above every breakpoint (320–1920 px); approved text with its exact spaces; no errors while starting (hydration); axe; nothing clipped (compared with the static page); no overflow; no links in the content, as on the static page. Same documented reveal-animation exception as the Services page |
| `tests/unit/home-content.spec.ts` | Hero, About Us, Services, Regional Presence (including the three addresses and six roadmap countries), Vision and Mission and Core Values text, Word paragraph numbers and button links match the static `index.html` exactly (old `#services`/`#contact` map to `/services/` and `/contact/`); the six sections are in the static order |
| `tests/unit/services-content.spec.ts` | Services page text (banner, the seven services' headings, paragraphs and lists, the closing text and button), Word paragraph numbers, section order and the alternating backgrounds match the static `index.html` exactly (old `#contact` maps to `/contact/`) |
| `tests/unit/team-content.spec.ts` | Our Team text (header, names, roles, biographies, partner text and the eleven partners), Word paragraph numbers and section order match the static `index.html` exactly |
| `tests/e2e/contact-page.spec.ts` | The complete Contact Us page: the same computed styles, position and size (to 0.5 px), text and text lines as the static page for every part (banner, company name, the three address tiles and every address line, email, website link, Email button and arrow) and the same page height, at each test width and at 1 px below, at and above every breakpoint (320–1920 px); link and button hover and focus; same banner image; approved text with its exact spaces; website link `target=_blank rel=noopener`; Email button `mailto:`; no form; Contact Us buttons on Home, Services and the header or footer open the page, old `/#contact` too; same keyboard order with visible focus; no errors while starting (hydration); axe; nothing clipped (compared with the static page); no overflow. Same documented reveal-animation exception as the Services page |
| `tests/unit/contact-content.spec.ts` | Contact Us text (header, company name, the three addresses, email, website link and Email button), Word paragraph numbers, section order and the absence of a form match the static `index.html` exactly |
| `tests/unit/navigation-content.spec.ts` | Every header, Services menu and footer text appears word-for-word in the static header or footer; card and footer links in the same order with the same destinations; footer placeholders (phones, social, UEN) stay unpublished |

The e2e suites run at **1440, 1024, 768, 390 and 360 px**.

**Visual comparison (from the first migrated section on):** take screenshots of the static site (`../public/`) and of the Next.js export at the same five widths, and compare them. A section is only accepted when they match.

---

## Accessibility

**Target:** WCAG 2.2 level AA.

### Automated checks (every test run)

- `tests/e2e/accessibility.spec.ts` runs axe-core with every rule tagged `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22a` and `wcag22aa` (70 rules in axe-core 4.14.1).
  - It covers every page and the 404 page, at all five widths.
  - Any violation fails the test.
  - Results axe marks "incomplete" (cannot decide automatically, e.g. text on top of images) are attached to the test report: check them by hand.
- `tests/e2e/quality.spec.ts`: keyboard order, skip link, visible focus and 44px touch targets.
- **The checks are proven to catch real problems.** A deliberately broken page was flagged for:
  - missing image alt text;
  - low colour contrast;
  - an unnamed button and an unnamed link;
  - an unlabelled field;
  - missing page language;
  - a small touch target.

### What automated tools cannot judge

Automated tools find only part of all accessibility problems. Automated rules cover all four migrated pages; the manual checks below are still needed.

**Manual checks for every migrated page or section** (at 1440, 1024, 768, 390 and 360 px):

1. **Keyboard only.** Every link, button, the Services mega menu, the phone menu, the country selector and back-to-top:
   - can be reached and used;
   - the focus ring is always visible and never hidden behind the sticky header (WCAG 2.4.11);
   - Escape closes menus and returns focus.
2. **Screen reader.** NVDA or VoiceOver:
   - page titles, headings in order (one `h1`), landmark names;
   - menu state ("expanded/collapsed");
   - selected country announced; current page announced in the navigation.
3. **Images.** Alt text says what matters (or is empty for decoration):
   - the 3D service graphics, banners, hero photo and Core Values motifs.
4. **Colour contrast on images and gradients.**
   - Text over the hero photo, the Services and Contact banners and the red footer gradient.
   - Axe cannot measure text on images.
   - The earlier static-site contrast checks (≥ 4.5:1) must be repeated on the migrated pages.
5. **Zoom and reflow.**
   - 200% browser zoom and 320 px width: no lost content and no sideways scrolling (WCAG 1.4.10).
   - Text spacing overrides (WCAG 1.4.12).
6. **Motion.** The approved design has no entrance or scroll animation (the static site's scroll-reveal script is switched off by its stylesheet on every page). Hover colour fades and the Services menu arrow turn are instant when "reduce motion" is set.
7. **Target size.** Small inline links meet WCAG 2.5.8 (24 px minimum, or enough spacing).
8. **Content wording** stays exactly as approved. Accessibility fixes must not reword client text: raise wording issues with the client instead.

Record the manual results for each migrated section next to its screenshot comparison.

## Rollback procedure

- **Permanent fallback:** branch `work/v26-design` (commit `5e550cf`) is never changed by the migration. It can be served exactly as before.
- **Migration checkpoints:** every approved stage is a commit on `work/nextjs-migration`, plus a local tag `checkpoint/nextjs-…`. To return to a checkpoint, check out that commit or tag. Never rewrite pushed history: undo with `git revert`.
- **Isolation:** all migration work lives in `site-v26/web/`. The static site in `site-v26/public/` is not modified. The tests check its images are unchanged; `git diff 5e550cf -- site-v26/public` must stay empty.
- **Previews:** see `docs/cloudflare-preview.md`, "Rollback and updates".

## Known limitations

- **Static export rules (by design).** No API routes, server actions, middleware/proxy, cookies, incremental regeneration, or Next.js-configured `redirects`/`rewrites`/`headers`. Headers come from `public/_headers` on Cloudflare Pages.
- **No contact form.** The approved static Contact Us page has none, so none was added: visitors use the Email button (`mailto:`, which needs a mail app on their device) or the email address shown. A form would need a form service or server hosting, plus client-approved wording.
- **Images are not optimised by Next.js** (`images.unoptimized`). The static site's images are already hand-sized WebP.
- **404 page:** a static host must be set up to serve `404.html` for unknown addresses. Cloudflare Pages does this automatically (to confirm when the preview is set up); `scripts/serve-out.mjs` does it locally.
- **Copyright year:** the HTML carries the build year; the browser then shows the visitor's current year.
- **404 page placeholder:** all four pages are migrated; only the 404 page is still a technical placeholder (its wording needs approval). Delete `src/styles/foundation.css` when it is replaced.
- **Header see-through effect:** the header has the static site's translucent, blurred background. On all four pages the real page content shows through it as on the static site.
- **ESLint coverage:** no jsx-a11y accessibility lint rules yet (see "Dependency versions"). axe-core browser tests cover the WCAG rules automatically; manual checks are still required (see "Accessibility").
- **Font files are large** (109–114 KB each; full character set). Subsetting to the characters the site needs is permitted by the licence and can be considered later.
- **The Claude artifact preview cannot host this site.** It refuses the `_next/` folder that every Next.js export uses. The planned private preview is Cloudflare Pages with Cloudflare Access.
