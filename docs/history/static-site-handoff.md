# Developer handoff — 360 Five Group website

Last updated: 2026-12-12. Read this first, then `site-v26/README.md` (where to edit, URL table).

## 1. Where the work is

| Item | Value |
| --- | --- |
| Repository | `Nazim9824/360-five-group` (private) |
| Active branch | `work/v26-design`. All approved work is here. |
| Website source | `site-v26/public/` (static HTML, CSS, vanilla JS) |
| `main` | Planning docs only (`675fd37`). Not touched by the redesign. Do not change without the owner's approval. |
| `recovery/v26-baseline` | Original Site Version 26 export (`3c29bd9`). Kept unchanged as a recovery point. |

Nothing has been merged into `main` or deployed. Merging and deploying need the owner's explicit approval.

### Approved commits on `work/v26-design` (newest first)

| Commit | What |
| --- | --- |
| `88a29fb` | Contact Us page header: red tile banner image with white text (committed with the migration baseline; owner's visual sign-off still to come) |
| `2fad56d` | Layered gradient footer: white panel inside a full-width red-to-pink gradient |
| `74f5f17` | Developer handoff: docs, changelog and 3D graphics source |
| `6fa5ac8` | Homepage Services section: seven cards with red 3D graphics |
| `a9d503d` | Services page header: red banner image with white text |
| `060acf9` | Services mega menu as seven image cards; full-width footer |
| `70f116c` | Modern UI redesign and client content compliance (hero, phone menu, Regional Presence, Core Values, footer, wording fixes) |
| `06d7759` and earlier | Footer, homepage and inner-page redesign steps; site structure simplification |

Every design step was reviewed by the owner at 1440, 1024, 768, 390 and 360 px before it was committed.

### Migration baseline

The static site at the head of `work/v26-design` (this commit) is the verified baseline for the planned Next.js migration. It holds the complete website: all pages, the approved designs and every local image in `site-v26/public/assets/`. Build and functionality checks passed on 2026-12-12. The Next.js migration has not started; wait for the owner's instruction. Local tag `checkpoint/pre-migration-baseline` (not pushed) marks the commit before the footer.

## 2. Run it locally

No install is needed for the website.

```bash
cd site-v26/public
python3 -m http.server 4173
```

Open http://127.0.0.1:4173/. To prepare the hosting folder: `node scripts/build-site.mjs` (copies `public/` to `dist/`, which is not committed).

## 3. What is on each page

**Shared header** (`public/index.html`, top): logo, Home, Services (mega menu with seven service cards), Our Team, Contact Us button. On phones the menu opens from a three-dot button.

**Shared footer** (`public/index.html`, bottom): layered design. A full-width red-to-pink mesh gradient (CSS only, no image) shows as a band above (80px desktop, 48px phones) and a thin frame around a white square-cornered panel. The gradient meets the section above it with no gap. In the panel: email (top right), logo, company name and description from the Word file, Quick Links, Current Presence (Singapore, Cambodia, India), the seven services, copyright and back-to-top. Social icons, Privacy, Terms and UEN are hidden placeholders. Styles: the "Site footer" block in `styles.css` (`.footer-shell`, `.footer-panel`).

**Home** (`<template id="page-home">`), in order:
1. Hero: red curves photo (`assets/hero/hero-red-curves.webp`) with white headline, intro and two buttons.
2. About Us, with the highlighted promise card.
3. Services: seven cards (`#home-services`), each linking to its section on the Services page. Graphics in `assets/services-3d/`, made with `tools/services-3d/`.
4. Our Regional Presence: three country buttons that show the office address, plus the Expansion Roadmap chips.
5. Our Vision / Our Mission cards.
6. Our Core Values: black band with three SVG motifs (`assets/values/`).

**Services** (`page-services`): red banner header (`assets/banners/services-banner.webp`) with white text, then the seven service sections (`#svc-<key>`), then the closing note and Contact Us button.

**Our Team** (`page-team`): content from the Word file. Portraits are placeholders.

**Contact Us** (`page-contact`): red tile banner header (`assets/banners/contact-banner.webp`) with white text, set up like the Services banner; then the addresses, email and website from the Word file.

Service keys used everywhere (URL hash, mega menu, homepage cards, Services sections, 3D files):
`market-entry`, `investment-advisory`, `gateway-to-asean`, `gateway-to-india`, `compliance`, `cfo-advisory`, `management-consulting`.

## 4. Content rules (owner's standing instructions)

- The client Word file `content/source/360 Five Group Website Content (client source).docx` is the single source of truth for all wording.
- Use its exact wording, spelling, punctuation, names, placeholders and order. Do not shorten service names.
- Do not add taglines, marketing claims, statistics or descriptions that are not in the Word file.
- Do not correct its grammar or facts on your own. Known issues are listed for client confirmation in `docs/content-compliance-report.md`, section 4.
- `docs/word-content-map.md` maps Word paragraphs to the site. Elements carry `data-source="<paragraph number>"`.

## 5. Open items for the next steps

1. **Mega menu photos are missing.** The seven mega-menu cards currently show the dark fallback colour. The photo rules are written but commented out in `public/styles.css` (search for `--mega-photo`). To finish: add seven licensed photos as `public/assets/services/<key>.webp` (about 800 × 500, 16:10), then uncomment that block. Use only properly licensed images and record their sources.
2. **Header "Contact Us" button** is still the older slate-blue colour. It has not been redesigned yet.
3. **Client confirmations needed** (see the compliance report, section 4): the associate partner count (text says six, the list has eleven with three "Unknown" placeholders), spelling in the Word file, the Gateway to ASEAN country list and other inconsistencies.
4. **Missing content:** approved team portraits, Privacy Policy and Terms. `#privacy` and `#terms` redirect to Home until those pages exist.
5. **Enquiry form / backend:** none yet. Do not add fake submission behaviour.
6. **Before any public launch:** remove `<meta name="robots" content="noindex,nofollow">` and change the `<title>` "private preview" in `public/index.html`, and only after the owner approves the launch.
7. **Hero image** is 1672 px wide. A larger source would look sharper on very wide screens.
8. **Reference images for the 3D graphics.** The owner's card-design and coin reference images were not available when the graphics were made, so they follow the written brief. They may be adjusted later with `tools/services-3d/`.

## 6. Working practice used so far

- One section at a time: make a checkpoint, implement, check at 1440, 1024, 768, 390 and 360 px, show screenshots, then commit and push only after the owner approves.
- Commit only to `work/v26-design`. Never modify `main` or `recovery/v26-baseline`. No merge or deploy without explicit approval.
- Keep the existing technology stack: static HTML, CSS and vanilla JavaScript, no framework and no build step for the site.
- Screenshots and test output go in `site-v26/.preview/`, which is ignored by Git.
