# 360 Five Group website

This is the persistent development workspace for the existing 360 Five Group corporate website. It keeps the existing source, approved content, image assets, and all saved V1.0–V1.17 checkpoints together.

## Current status
- **Technology:** static HTML, CSS and vanilla JavaScript. No backend, no build step needed to edit.
- **Pages (4, from the client Word file):** Home / About Us, Services (7 services as sections), Our Team, Contact Us.
- **Header and footer:** one copy each in `public/index.html`, shared by every page.
- **Backend:** none. The enquiry form, team portraits, Privacy Policy and Terms are pending. Do not add fake submission behaviour.
- **Design:** homepage, header and all pages use a light palette (warm white, sand, sage, sky, slate-blue accent) with Inter Display (styles in the "Homepage redesign" block at the end of `styles.css`). Services, Our Team and Contact Us use the same system (inner-pages block at the end of `styles.css`). Footer stays black and white. Original logo and assets unchanged.

## Where to edit (UI changes only)
| Change | File |
| --- | --- |
| Text, layout or markup of a page | `public/index.html`, inside `<template id="page-home">`, `page-services`, `page-team` or `page-contact` |
| Header / menu / footer | `public/index.html` (top `<header>` and bottom `<footer>`) |
| Colours, fonts, spacing | `public/styles.css` |
| Images | `public/assets/` |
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
- `docs/` — website plan, Word-to-site content map, design-reference screenshots
- `versions/` — history notes for earlier V1.x checkpoints
- `scripts/build-site.mjs` — copies `public/` to `dist/` for hosting
- `.openai/hosting.json` — private preview hosting configuration

## Local validation
Run `node scripts/build-site.mjs` to prepare `dist/`. Run `node --check public/app.js` to validate the client router. No npm install or backend service is required.

## Preview and publishing
The private Sites preview uses one stable URL. Each approved implementation is committed in the Site source repository, packaged from `dist/`, saved as a recoverable Site version, and deployed to that same private preview. Production-domain release remains separate and requires explicit approval.

## Version control
See `CHANGELOG.md` and `versions/README.md`. The original project V1.0 archive is preserved. The current private GitHub project `Nazim9824/360-five-group` still contains its planning docs; automatic GitHub synchronization is not configured yet. The Sites source repository is the active source for this preview until GitHub sync is wired in.

## Content and release gaps
Approved team portraits and final Privacy Policy / Terms & Disclaimer text are not yet available. The original project plan also flags questions about the associate-partner count and list, Gateway to ASEAN market wording, corporate entity name, email address, address spelling, and approved professional credentials. Do not invent replacement facts.
