# Engineering audit and refinement — 360 Five Group website (Next.js)

> Historical record (written before the repository restructuring): paths below use the old layout. `site-v26/web/` is now `frontend/`, `src/content/` is `src/data/`, `src/components/sections/<page>/` is `src/components/<page>/`, and `src/components/routing/` is in `src/components/layout/`.

Branch `work/engineering-refinement`, created from `540a753` (the latest approved and pushed
design checkpoint on `work/nextjs-ui-redesign`). Local only: nothing pushed, merged or deployed.

How to read this document:
- **Verified** means reproduced or measured in this session, with the command or test named.
- **Recommendation** means not changed. The reason is given.
- **Not tested** means it could not be checked here. The reason is given.

## 1. Executive summary

The codebase was already in good shape for a four-page static corporate site:
- TypeScript runs in strict mode.
- There is no `any`, no unsafe HTML and no secrets.
- Every page is pre-rendered.
- Only small, focused parts run in the browser.
- 877 tests already existed.

The audit found **one high-severity defect**:
- A malformed `#` in an address (for example `/team/#%`) emptied every page: header, content and footer.
- It is fixed and covered by a new test.

The other findings are low severity or are recommendations.

Changes made:
- The High defect fix.
- A new guard test that makes the earlier Our Team stylesheet-order bug class fail the tests if it ever comes back.
- Removal of one unused component variant.
- Two small robustness and maintenance fixes.

No visual change was intended, and none was found: the 63 baseline screenshots were all pixel-identical after the changes.

## 2. Baseline and method

| Item | Before (540a753) |
|---|---|
| Type check / ESLint / build | pass / pass / pass (7 routes, static export) |
| Tests | 877 (750 passed, 127 skipped by design, 0 failed — last full run) |
| `npm audit` (all and `--omit=dev`) | 0 vulnerabilities |
| JavaScript shipped (13 files) | 617,281 bytes raw |
| CSS shipped | 40,704 bytes raw |
| Static reference site fingerprint | `36e64de3…7de6` |

Visual baseline:
- 63 full-page screenshots: 4 pages and the 404 page, at 1440, 1024, 768, 430, 390, 360 and 320 px.
- Each page was captured with motion and with reduced motion.
- Lazy images were forced to load first.
- Two captures were byte-identical, so the baseline is deterministic.

Tools:
- Chromium only: it is the only browser installed in this environment (see §9).
- Lab performance runs used Playwright and the Chrome DevTools Protocol, described in §6.

## 3. Architecture assessment

The architecture is proportional to the site, and no restructuring was needed.
- **App Router, static export** (`output: "export"`, `trailingSlash`): four page routes, one layout, a 404 page and `robots.txt`. Every route is pre-rendered.
- **Server/client boundary.** Only these run in the browser:
  - `MainNav` (menus);
  - `CountrySelector` (address selection);
  - `ScrollMediaReveal` (About animation);
  - `HistoryScroll` and `LegacyHashRedirect` (routing);
  - `SkipLink`, `BackToTop` and `CurrentYear`.
  Sections pass server-rendered content into client components as children or props (for example the Regional Presence intro), so content is not duplicated in JavaScript.
- **Content and configuration.** Approved text lives in `src/content/*.ts`, tied to Word-document paragraph numbers, with unit tests checking it against the static site. Routes, breakpoints and metadata are in `src/lib`.
- **Styling.** CSS Modules plus four global files: tokens, base, fonts and a temporary foundation file. Shared components keep outer margins in `:where()`, so section classes can set them.
- **Dependencies.**
  - Runtime: `next`, `react` and `react-dom` only.
  - Development: TypeScript, ESLint and Playwright with axe.

## 4. Verified findings

Severity scale:
- **Critical:** data loss or security breach.
- **High:** a visitor-facing failure.
- **Medium:** risk that needs action before launch.
- **Low:** maintainability or robustness.

| # | Severity | Finding | Root cause | Files | Status |
|---|---|---|---|---|---|
| H1 | High | An address with a malformed `#` (e.g. `/#%`, `/team/#%E0%A4%A`) shows an empty page: header, content and footer disappear. Navigation stops working. | `decodeURIComponent` throws on a malformed escape; the uncaught error in an effect stops the React app. | `src/components/routing/HistoryScroll.tsx:20` (before) | **Fixed** (commit 1). Regression test on all four pages, which failed before the fix. |
| M1 | Medium | `/design-system/`, a developer reference page, is in the production output (150 KB HTML), reachable by direct address. It is `noindex` and not linked. | Kept on purpose for the component tests; `docs/design-system.md` lists it for removal before launch. | `src/app/design-system/`, `src/components/design-system/` | **Recommendation:** remove before launch. Not removed now: 60 component tests (`tests/e2e/design-system.spec.ts`, 12 per width) use it, and removing it would reduce coverage. |
| C1 | Low (was the cause of a real visual change) | A section's one-class rule and a shared component's one-class rule setting the same property depend on stylesheet bundle order. This is what changed the Our Team line height earlier. | Equal CSS specificity; bundle order is decided by the build. | Pattern; only instance was `team/TeamSections.module.css`, already fixed with `p.text` | **Guarded** (commit 2): `tests/unit/css-order.spec.ts` scans every section override and fails on such a pair. Confirmed to fail when the Our Team fix is reverted. No other instance exists. |
| L1 | Low | Unused "plain" page-header variant (off-white with accent line); no page has used it since UI Update 02. The README still described it. | Left over after UI Update 02. | `src/components/sections/PageHero.tsx`, `.module.css`, `README.md` | **Removed** (commit 2). |
| L2 | Low | Non-null assertion `find(...)!` on the Services page content lookup: a missing entry would fail later with an unclear error. | Type assertion instead of a check. | `src/app/services/page.tsx:15` (before) | **Fixed** (commit 2): explicit check with a clear build error. |
| L3 | Low | The review widths are listed twice: `REVIEW_WIDTHS` says "also the Playwright projects", but `playwright.config.ts` had its own copy. | Duplication. | `playwright.config.ts`, `src/lib/breakpoints.ts:36` | **Fixed** (commit 2): config reads `REVIEW_WIDTHS`. Same 5 projects. |
| L4 | Low | The 404 page carries two robots tags (`noindex` from Next.js and the site's `noindex, nofollow`). | Next.js adds its own tag to not-found pages. | `out/404.html` | **No change**: harmless; both say "do not index". |
| L5 | Low | Font-swap layout shift: when Inter Display arrives on a slow connection, text re-wraps. Measured CLS on mobile: Team 0.044, Home 0.010, below the 0.1 target. | `font-display: swap` without fallback metrics. | `src/styles/fonts.css` | **Recommendation** (§6). |

Checked and found sound (no change):
- **Strict TypeScript.** `noUncheckedIndexedAccess` is on. There is no `any`, no `@ts-` comment and no ESLint disable apart from the documented `<img>` exception. The only type assertion left in source is `MainNav.tsx:73` (`event.target as Element`), which is safe for click events.
- **Effects and listeners.** Every effect that adds a listener, `ResizeObserver`, timer or animation frame removes it on cleanup:
  - `MainNav`, `HistoryScroll`, `LegacyHashRedirect`, `ScrollMediaReveal`;
  - `location-hash.ts`, which also clears its pending timers.
  Keys are stable content keys. The year in the footer avoids a hydration mismatch (`useSyncExternalStore`).
- **About scroll animation** (`ScrollMediaReveal.tsx`):
  - The scroll handler is passive and throttled to one animation frame.
  - Each frame does all its reads (`getBoundingClientRect`) before its writes (`transform`, `opacity` only), so there is no layout thrashing.
  - Measuring is done only on resize (`ResizeObserver`) and when the reduced-motion setting changes.
  - Reduced motion and no JavaScript show the final layout.
  - Verified: resizing only the window height re-measures the pinned stage (900 → 700 → 1100 px gives `--stage-h` 811 → 611 → 1011 px).
  - Forward, reverse and touch scrolling are covered by `about-scroll.spec.ts`.
  - **No change was made to the animation.**
- **Security.**
  - No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, storage, cookies, third-party scripts or environment variables in the site.
  - The one external link opens with `rel="noopener"`.
  - No secrets or credential files are in the repository.
  - The development server script refuses paths outside `out/` and malformed addresses.
- **CSS.**
  - One `!important`: the standard reduced-motion reset, copied from the static site.
  - z-index values are few and local: header 30, skip link 100, local stacking 1–2.
  - `-webkit-backdrop-filter` is added automatically by the build for older Safari.
  - No unused CSS module classes.
  - Every colour, length and breakpoint exists in the approved stylesheet (existing test).

## 5. Accessibility (WCAG 2.2 AA)

Automated checks (verified):
- **What ran.** axe-core 4.14 with the WCAG 2.0, 2.1 and 2.2 A/AA rules.
- **Pages.** All 4 pages and the 404 page.
- **Widths.** 7 widths: 1440, 1024, 768, 430, 390, 360 and 320 px.
- **States.**
  - default;
  - phone menu open (≤760 px) or Services menu open (wider);
  - a Regional Presence country selected (Home).
- **Result: 0 violations in all 105 combinations.**
- The existing test suite also runs axe on every page and section at its 5 widths.

Manual checks in a scripted browser (verified):
- **Keyboard order:**
  - phone: skip link → logo → menu button → content;
  - desktop: skip link → logo → Home → Services → Our Team → Contact Us → content.
- **Closed phone menu.** Its links are not reachable by Tab.
- **Focus.** Every focused control shows a visible focus ring.
- **Escape.** It closes menus and returns focus (existing tests).
- **Country cards.** They are native buttons with `aria-pressed`, and the address is in a polite live region (existing tests).

Not verified:
- **Real screen readers.** VoiceOver, NVDA and TalkBack are not available here.
- **Contrast inside photos.** axe cannot judge text on background images; the banner shades are the approved design.

This is not a claim of full WCAG compliance. A manual screen-reader pass before launch is recommended.

## 6. Performance

Lab measurements only (median of 3 cold loads, served from `out/` without compression):
- **Mobile profile:** 390×844 px at 3× pixel density, 150 ms latency, 1.6 Mbps down / 750 kbps up, CPU slowed 4×.
- **Desktop profile:** 1440×900 px, no throttling.

These are not real-user Core Web Vitals.

| Profile | Page | FCP before → after (ms) | LCP before → after (ms) | CLS | Long tasks >50 ms, total (ms) before → after |
|---|---|---|---|---|---|
| Mobile | Home | 1280 → 1300 | 1280 → 1300 | 0.010 | 106 → 120 |
| Mobile | Services | 1272 → 1268 | 2632 → 2604 | 0.001 | 106 → 127 |
| Mobile | Our Team | 1280 → 1308 | 2756 → 2744 | 0.044 | 100 → 154 |
| Mobile | Contact Us | 1268 → 1284 | 2084 → 2092 | 0 | 93 → 110 |
| Desktop | all four | 132–160 → 144–176 | same as FCP | 0 | 0 → 0 |

Per page (both runs):
- JavaScript 478 KB, CSS 40 KB and fonts 329–440 KB, all raw.
- LCP and CLS meet the targets (LCP ≤ 2.5 s, CLS ≤ 0.1) except mobile Services and Our Team LCP. On this deliberately slow profile they are 2.6–2.75 s: the banner image is the LCP element, and the server sends files without compression.
- The refinement did not aim to change performance; the code changes add 59 bytes of JavaScript. The higher long-task totals in the second run are not explained by those 59 bytes, which run only when the address has a #part. They are most likely run-to-run variation under CPU throttling, but this was not confirmed with more runs.

Interaction latency (lab proxy for INP, mobile profile): Real clicks were measured with the browser's Event Timing API:
- open or close the phone menu: 24–56 ms;
- select a country: 24–40 ms;
- open the menu and go to Our Team: 48 ms.

All are below the 200 ms target.

Findings and recommendations (not changed):
- **Fonts (largest transfer, 329–440 KB per page).**
  - The five Inter Display files are the unmodified official release. Tests check them byte-for-byte and their licence requires them to stay intact.
  - Subsetting to Latin would cut about two-thirds of their size, but it changes approved assets. Recommend deciding this with the client before launch.
- **Layout shift from font swap (L5).**
  - Fallback font metrics (`size-adjust` and ascent overrides on a local fallback face) would reduce it without changing the final look.
  - Not done now: it is a font-loading change that needs its own visual check on slow connections, and CLS is already under 0.1.
- **Compression.** Brotli or gzip at the host would cut the 617 KB of JavaScript to about 180 KB transferred. This is hosting configuration (§8).
- **JavaScript.** About 478 KB raw per page is framework code (Next.js and React). Section code is small. No unnecessary client components were found.

## 7. Test and visual regression results

| Check | Result |
|---|---|
| `npm run typecheck` | pass, 0 errors |
| `npm run lint` | pass, 0 problems |
| `npm run build` (static export) | pass, same 7 routes |
| `npm audit` | 0 vulnerabilities |
| Full Playwright suite, run once after all changes | **756 passed, 127 skipped, 0 failed** (883 tests). |
| Visual regression | 63 of 63 screenshots pixel-identical to the baseline. Covers 4 pages and 404, 7 widths (1440–320 px), motion and reduced motion. |
| Console and page errors while capturing | none |
| Static reference site fingerprint | unchanged (`36e64de3…7de6`) |

About the suite numbers:
- 877 tests before, 750 passed. The 6 new tests are the H1 regression test at 5 widths and the CSS-order unit test.
- The 127 skipped tests are the same as before: tests that apply only at some widths.
- No existing test was deleted, skipped or weakened.

## 8. Hosting-dependent requirements (not configured here)

`out/_headers` (Cloudflare Pages format) already sends:
- `X-Robots-Tag: noindex, nofollow`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`

To decide with the host at launch:
1. **HTTPS and HSTS** (`Strict-Transport-Security`), once the final domain is on HTTPS.
2. **Content-Security-Policy.** Next.js static export adds small inline scripts, so the policy needs `script-src 'self' 'unsafe-inline'` or hashes generated at build. Also: `frame-ancestors 'none'`, which replaces `X-Frame-Options`.
3. **Compression** (Brotli or gzip) and long cache lifetimes for `/_next/static/*` (file names change with content) and `/fonts/*`.
4. **Remove the noindex protections only when launch is approved:**
   - `robots.ts`;
   - the layout's `robots` metadata;
   - `_headers` `X-Robots-Tag`.
5. **Items that need the final domain or client content** (not invented here):
   - canonical URLs;
   - `sitemap.xml`;
   - Open Graph and social images;
   - a meta description;
   - a favicon.
   The static site had none of these either.
6. **Final 404 wording.** The current 404 page is a technical placeholder.

## 9. Dependency assessment

- **Runtime:** `next` 16.5.1, `react` and `react-dom` 19.3.1. `npm audit`: **0 vulnerabilities**.
- **Development:**
  - TypeScript 5.9.3;
  - ESLint 10.17 with typescript-eslint 8.75, the Next.js plugin and react-hooks 7.1;
  - Playwright 1.63 and axe-core.
- No upgrades were made: nothing needed one.
- `npm ls` reports three "extraneous" packages: `@img/sharp-wasm32`, `@emnapi/runtime` and `tslib`. They are optional platform packages of the image library recorded in `package-lock.json`, not unused dependencies of this project.
- `eslint-plugin-jsx-a11y` is not used because it does not support ESLint 10 yet. axe tests cover accessibility instead.
- **Browsers:**
  - Only Chromium is installed in this environment, and installing others was not allowed.
  - **Firefox and WebKit/Safari were not tested.**
  - The CSS features used (`:has()`, `text-wrap: pretty`, `aspect-ratio`, `inset`) are supported in current Firefox and Safari. `text-wrap: pretty` is ignored where unsupported, giving ordinary line breaks.

## 10. Remaining technical debt and maintenance recommendations

1. Remove `/design-system/` before launch, with the component tests that use it (M1).
2. Replace the 404 placeholder wording and remove `src/styles/foundation.css` once it is approved.
3. Run Firefox and Safari checks, and a screen-reader pass, before launch.
4. Decide font subsetting and fallback metrics (§6) with a visual check.
5. Keep the rule enforced by `tests/unit/css-order.spec.ts`: to override a shared component's style from a section, give the section rule more weight (`p.text`, `.parent .x`).
6. Keep using `npm run verify` (type check, lint, build, tests) before every checkpoint.

## 11. Commits (local, not pushed)

All on `work/engineering-refinement`; each has a local tag.

| Commit | Tag | Change |
|---|---|---|
| `f0059f0` | `checkpoint/eng-01-hash-decode` | H1 fix and regression test |
| `85c5191` | `checkpoint/eng-02-css-guard-cleanup` | CSS-order guard (C1); L1, L2 and L3 fixes |
| (this report) | `checkpoint/eng-03-audit-report` | `ENGINEERING_AUDIT.md` |

Files changed:
- `src/components/routing/HistoryScroll.tsx`
- `src/components/sections/PageHero.tsx`
- `src/components/sections/PageHero.module.css`
- `src/components/sections/README.md`
- `src/app/services/page.tsx`
- `playwright.config.ts`
- `tests/e2e/routing.spec.ts`
- `tests/unit/css-order.spec.ts` (new)
- `ENGINEERING_AUDIT.md` (new)

Not changed: the static site (`site-v26/public`), and every protected branch.
