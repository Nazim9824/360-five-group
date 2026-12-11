# 360 Five Group website

This is the persistent development workspace for the existing 360 Five Group corporate website. It keeps the existing source, approved content, image assets, and all saved V1.0–V1.17 checkpoints together.

## Current status
**Start with `docs/HANDOFF.md`**: branch, approved commits, page-by-page overview, content rules and open items.

- **Technology:** static HTML, CSS and vanilla JavaScript. No backend, no build step needed to edit.
- **Pages (4, from the client Word file):** Home / About Us, Services (7 services as sections), Our Team, Contact Us.
- **Header and footer:** one copy each in `public/index.html`, shared by every page.
- **Backend:** none. The enquiry form, team portraits, Privacy Policy and Terms are pending. Do not add fake submission behaviour.
- **Design:** Inter Display throughout. Red hero photo with white text on Home, red banner header on Services, homepage Services cards with red 3D graphics, black Core Values band, black full-width footer. The Services mega menu uses seven image cards (photos still to be added, see the handoff). Original logo unchanged.

## Where to edit (UI changes only)
| Change | File |
| --- | --- |
| Text, layout or markup of a page | `public/index.html`, inside `<template id="page-home">`, `page-services`, `page-team` or `page-contact` |
| Header / menu / footer | `public/index.html` (top `<header>` and bottom `<footer>`) |
| Colours, fonts, spacing | `public/styles.css` |
| Images | `public/assets/` (`hero/`, `banners/`, `services-3d/`, `values/`, `presence/`) |
| Homepage Services 3D graphics | `tools/services-3d/` (re-render, then export to `public/assets/services-3d/`) |
| URLs, redirects, tab titles | `public/app.js`, the `ROUTES` table at the top (nothing else in app.js needs editing) |

## URLs
| URL | Shows |
| --- | --- |
| `#home` (or no hash) | Home / About Us |
| `#about` | Home, scrolled to About Us |
| `#services` | Services |
| `#market-entry`, `#investment-advisory`, `#gateway-to-asean`, `#gateway-to-india`, `#compliance`, `#cfo-advisory`, `#management-consulting` | Services, scrolled to that service |
| `#team` | Our Team |
| `#contact` | Contact Us |
| `#presence`, `#regional-presence` (old) | Redirect to Home, scrolled to Our Regional Presence |
| `#privacy`, `#terms` (old) | Redirect to Home until those pages exist |
| anything else | Redirect to Home |

To add a page: add a `<template id="page-NAME">` in `index.html`, add `NAME: { page: 'NAME', title: '…' }` to `ROUTES`, and link to `#NAME`.

## Project structure
- `public/` — the website (`index.html`, `styles.css`, `app.js`, `assets/`)
- `content/` — approved content JSON and the unchanged client Word file
- `assets/brand/` — original logo variants
- `docs/` — developer handoff (`HANDOFF.md`), content compliance report, website plan, Word-to-site content map, design-reference screenshots
- `tools/services-3d/` — source for the homepage Services 3D graphics (not loaded by the website)
- `versions/` — history notes for earlier V1.x checkpoints
- `scripts/build-site.mjs` — copies `public/` to `dist/` for hosting
- `.openai/hosting.json` — private preview hosting configuration

## Local validation
Run `node scripts/build-site.mjs` to prepare `dist/`. Run `node --check public/app.js` to validate the client router. No npm install or backend service is required.

## Preview and publishing
The private Sites preview uses one stable URL. Each approved implementation is committed in the Site source repository, packaged from `dist/`, saved as a recoverable Site version, and deployed to that same private preview. Production-domain release remains separate and requires explicit approval.

## Version control
All approved work is on the GitHub branch `work/v26-design` of `Nazim9824/360-five-group`; see `docs/HANDOFF.md` for the commit list. `main` and `recovery/v26-baseline` are kept unchanged. See `CHANGELOG.md` for history and `versions/README.md` for the earlier V1.x checkpoints.

## Content and release gaps
Approved team portraits and final Privacy Policy / Terms & Disclaimer text are not yet available. The original project plan also flags questions about the associate-partner count and list, Gateway to ASEAN market wording, corporate entity name, email address, address spelling, and approved professional credentials. Do not invent replacement facts.
