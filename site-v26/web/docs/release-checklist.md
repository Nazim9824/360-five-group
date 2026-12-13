# Release checklist (Next.js site)

Final migration audit, 13 December 2026, at commit `9657870`. Nothing here is set up on any host, and
search engines stay blocked. Every launch step needs the owner's approval. Open content questions are
in [`pending-decisions.md`](pending-decisions.md).

## 1. Audit results

| Area | Result |
| --- | --- |
| Content | Compared directly with the client's Word document (`../content/source/`, 150 paragraphs, 139 with text). 128 numbered paragraphs appear on the site, each exactly once. The other 11 are document/section titles used as page names, the presence-panel labels and country lists, and two headings ("Our Vision ", "Our Mission:"). Nine differences are formatting only, the same as on the approved static site: the Core Values heading and sentence are separate elements (20–22), and six paragraphs of Michael Koh's profile lose the Word first-line tab (99–104). Spellings and placeholders are unchanged. |
| Visual | 0 pixel differences from the static site, with the same fonts, on every page and section at 1440, 1024, 768, 390 and 360 px. No horizontal scrolling at 320 px either. |
| Accessibility (automated) | axe-core (WCAG 2.0/2.1/2.2 A and AA rules, none disabled): no violations on any page, at every width, with the menus open. Lighthouse accessibility 100. Text over images and gradients meets AA; the Services banner at 1440 px has a few bright pixels behind the title and intro (lowest local contrast 2.6 and 2.5, typical 4.8 and 6.7). Making it stronger would change the approved design. |
| Accessibility (scripted checks) | Focus is never hidden behind the sticky header. Larger text spacing (WCAG 1.4.12) causes no clipping. Reflow at 320 px works. |
| Not tested (manual) | Screen readers (NVDA with Chrome, VoiceOver with Safari), Windows contrast themes, 400 % browser zoom by hand. The automated results do not prove full WCAG 2.2 AA compliance. |
| Security | `npm audit`: 0 vulnerabilities (runtime and development). No credentials, `.env` files or private keys in the repository. |

### Performance (lab data, not real visitors)

Lighthouse 12.8.2 on this machine, serving `out/` with compression and long caching of hashed files, as
a static host would. Mobile = simulated mid-range phone on slow 4G. Real-visitor data exists only after
launch (Search Console / Chrome UX Report).

| Page | Mobile score | Mobile LCP | FCP | TBT | CLS | Desktop score | Desktop LCP | Transferred (mobile) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Home | 87 | 4.0 s | 1.0 s | 84 ms | 0 | 99 | 1.0 s | 749 KB |
| Services | 86 | 4.1 s | 1.0 s | 78 ms | 0 | 99 | 0.9 s | 584 KB |
| Our Team | 88 | 3.8 s | 1.8 s | 58 ms | 0 | 100 | 0.7 s | 657 KB |
| Contact Us | 91 | 3.5 s | 1.0 s | 88 ms | 0 | 100 | 0.8 s | 562 KB |

Per page (compressed): scripts 123 KB, CSS 9 KB, fonts 329 KB (440 KB on Our Team, which also uses
Bold), images 72–267 KB, HTML 6 KB. The build holds 611 KB of JavaScript (184 KB gzipped) and 40 KB of
CSS (9 KB gzipped) in all. Every file in `assets/` and `fonts/` is used, apart from the font licence,
which must ship with the fonts.

What slows mobile LCP: the largest element is the hero or banner background image (Home, Services,
Contact Us) or, on Our Team, the intro text. They compete with the three font files (329 KB), which
load first. Possible
improvements, none needed for release, each to be checked against the approved look: preload the
hero/banner image, preload fewer font weights, or subset the fonts to the characters used. Lighthouse
also reports unused JavaScript and older-browser code from the framework. The small `.txt` requests are
Next.js preparing linked pages for instant navigation; keep them.

## 2. Release blockers

1. **404 page:** approve its wording ([`pending-decisions.md`](pending-decisions.md), item 1), then
   replace the placeholder.
2. **Client content:** portraits, the three "Unknown" partners and the "six" count, spelling
   confirmations, footer placeholders, Privacy Policy and Terms pages (items 2–4).
3. **Internal pages and tools:** remove the design-system page and the other items listed in item 7 in
   the release branch only. They stay in the working branch.
4. **Hosting and access:** no host is set up. A private preview (Cloudflare Pages with Cloudflare
   Access) is planned in [`cloudflare-preview.md`](cloudflare-preview.md) and needs the owner's approval.
5. **Owner approval** of the final domain and launch date.

## 3. Launch-dependent tasks (only at an approved launch)

### Search engines

| Task | Today | At launch |
| --- | --- | --- |
| Indexing | Blocked in three places: `public/_headers` (X-Robots-Tag), `src/app/robots.ts` (Disallow: /), page metadata (`robots: noindex`). The 404 page also has Next.js's own `noindex`. | Lift all three together; keep `noindex` on the 404 page. |
| Page titles | Unique: "360 Five Group \| Home / Services / Our Team / Contact Us / Page not found". | Keep, or client-approved titles. |
| Meta descriptions | None (the static site had none). | Client-approved text. Candidates from the Word document, word for word: Home 3, Services 26, Our Team 93, Contact Us 131. Using them this way needs approval. |
| Canonical URLs | None. | Add `metadataBase` and canonical addresses once the domain is confirmed (`www` or not, with trailing slashes). |
| Sitemap | None; `robots.txt` blocks everything. | Add `src/app/sitemap.ts` (four pages) and point `robots.txt` to it. |
| Social sharing (Open Graph) | None. | Title, description and an approved share image (1200 × 630 px). |
| Favicon | None on either site. Browsers ask for `/favicon.ico` and get 404 (one console error). | An approved icon, e.g. made from the logo. |
| Headings | One `h1` per page. The Services menu's `h2` comes before the `h1` in the page code (same as the static site). | Optional fix during the redesign. |
| Language | `lang="en"`, as on the static site. | Keep, unless the client wants a regional variant. |

### Host settings

- Serve `404.html` for unknown addresses, from the domain root, with trailing-slash addresses.
- Compression on; long caching for `/_next/static/` (file names change with every build).
- Security headers today: `X-Content-Type-Options` and `Referrer-Policy`. At launch, consider HSTS
  (HTTPS only), `Permissions-Policy`, framing protection and a Content-Security-Policy. Test each
  against the site first; Next.js uses small inline scripts.
- Analytics or tracking: none. Adding any needs approval and a privacy notice.

## 4. Dependencies

| Package | Installed | Note |
| --- | --- | --- |
| next, react, react-dom | 16.5.1, 19.3.1, 19.3.1 | Latest available. |
| @playwright/test | 1.63.0 | 1.66.0 exists; kept to match the browser installed for tests. |
| typescript | 5.9.3 | 7.x is a new major version; upgrade only once typescript-eslint supports it. |
| @types/node | 22.x | Matches the required Node.js 22. |

Run `npm audit` again just before launch. The Inter Display fonts are under the SIL Open Font Licence,
shipped as `/fonts/LICENSE.txt`.

## 5. Keep in the working branch

The design-system page, `scripts/make-preview-snapshot.mjs`, `scripts/serve-out.mjs` and all tests
stay until a release branch is made. They are development tools, and none of them is linked from the
site.
