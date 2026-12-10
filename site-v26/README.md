# 360 Five Group website

This is the persistent development workspace for the existing 360 Five Group corporate website. It keeps the existing source, approved content, image assets, and all saved V1.0–V1.17 checkpoints together.

## Current status
- **Website version:** V1.17 (Services layout repair after V1.16)
- **Hosted preview:** private at https://five-360-group-preview.rightseahorse512.chatgpt.site (ChatGPT sign-in required)
- **Technology:** static HTML, CSS, and vanilla JavaScript
- **Pages:** 15 hash-routed pages: Home, About, Services, seven service details, Presence, Team, Contact, Privacy Policy, and Terms & Disclaimer
- **Current functionality:** responsive navigation and service menu, hash routing, regional presence selector, email CTA, company website link
- **Backend:** none is connected. The enquiry form/backend and team portraits are pending; the current approved contact flow is the email link. Do not represent pending items as implemented or add fake submission behavior.
- **Design:** black, white, charcoal, and neutral gray; red visual styling is paused. The original logo and approved assets remain unchanged.

## Project structure
- `public/` — editable website source
- `content/` — approved content JSON and unchanged client source document
- `assets/brand/` — original logo variants
- `docs/references/` — supplied design-reference screenshots
- `docs/` — sitemap, content questions, and QA notes
- `versions/archives/` — V1.0–V1.6 recovery packages
- `scripts/build-site.mjs` — copies the site source to the hosting output `dist/`
- `.openai/hosting.json` — private Site identity and static hosting configuration

## Local validation
Run `node scripts/build-site.mjs` to prepare `dist/`. Run `node --check public/app.js` to validate the client router. No npm install or backend service is required.

## Review status
- Static build, JavaScript syntax, route-target scan, and whitespace checks pass.
- The private preview is owner-only and requires ChatGPT sign-in; V1.5 build and browser checks are recorded below.
- Browser review at the available 681 px viewport confirmed the redesigned homepage, Services, Regional Presence, Contact, and Team layouts; the mobile menu/Services mega menu, country selector, contact CTA, and service route are working. Exact 1440px, 768px, 390px, and 360px screenshots remain unverified because the managed browser viewport cannot be resized in this session.
- The managed browser does not provide a desktop-width viewport in this session, so desktop visual review remains unverified. Browser console errors were limited to extension metadata, not the website.

## Preview and publishing
The private Sites preview uses one stable URL. Each approved implementation is committed in the Site source repository, packaged from `dist/`, saved as a recoverable Site version, and deployed to that same private preview. Production-domain release remains separate and requires explicit approval.

## Version control
See `CHANGELOG.md` and `versions/README.md`. The original project V1.0 archive is preserved. The current private GitHub project `Nazim9824/360-five-group` still contains its planning docs; automatic GitHub synchronization is not configured yet. The Sites source repository is the active source for this preview until GitHub sync is wired in.

## Content and release gaps
Approved team portraits and final Privacy Policy / Terms & Disclaimer text are not yet available. The original project plan also flags questions about the associate-partner count and list, Gateway to ASEAN market wording, corporate entity name, email address, address spelling, and approved professional credentials. Do not invent replacement facts.
