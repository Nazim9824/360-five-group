# Changelog

## 2026-12-03 — Project initialization
- Private repository connected.
- Initial planning and handoff documentation added.
- Design and implementation pending.

## 2026-12-04 — V1.4 workspace and private preview setup
- Imported the existing V1.4 website into the persistent Sites source workspace without changing its approved content or visual design.
- Preserved the V1.0–V1.4 ZIP checkpoints, original source document, logo files, and supplied design references.
- Confirmed the project is a static HTML/CSS/vanilla JavaScript site with 15 hash-based pages and no existing backend.
- Added a deterministic static build/copy step and private preview hosting configuration.
- Production publishing remains separate from this private review environment.

## 2026-12-04 — V1.4 baseline deployed
- Connected the existing source to one persistent private Sites source repository and deployed it to the stable review URL.
- Saved the published source as a recoverable Site version; V1.0–V1.4 source archives remain in `versions/archives/`.
- Verified the build, JavaScript syntax, homepage, mobile navigation, services menu, one service route, logo loading, and horizontal overflow at a 681 px browser width.
- Desktop-width browser review remains unverified because the available managed browser viewport is narrow. The private hosted URL currently presents its expected ChatGPT sign-in gate to unauthenticated browser sessions.
- No site design, page copy, or functionality was changed during workflow setup.

## 2026-12-04 — V1.5 homepage services and navigation
- Reworked the homepage services section into a spacious two-column grid of seven linked service panels with restrained inline line icons, approved existing service descriptions, and a clear “View all services” CTA.
- Changed the section to a light neutral surface with readable typography, refined panel corners, subtle borders, and restrained hover/focus states.
- Refined navigation spacing and the red active-route treatment while preserving its routes, mobile menu, and existing Services mega menu.
- Kept the current regional facts as text; no company metrics or statistics were added.
- Preserved the existing hero, other homepage sections, footer, contact email link, and all existing routes.
- Verified the V1.5 static build and JavaScript syntax. At the available 681 px browser width, the service panels stack in one column without horizontal overflow; the logo and local assets load, and a service panel and Services CTA reach their existing routes.
- Desktop visual review remains unverified because the managed browser viewport is limited to 681 px. The private hosted preview remains behind owner ChatGPT sign-in.


## 2026-12-04 — V1.6 responsive and section repair
- Reworked the homepage fact strip into an editorial row with the approved 30-year experience for Michael Koh, more than 15 years of professional experience for Babulal Parihar, and the existing Singapore/Cambodia/India presence. Each figure is attributed to its approved biography; no company-wide statistic was added.
- Changed the Services section to a split editorial heading and a featured first service followed by the existing six service links in a two-column layout. Moved the existing “View all services” CTA beside its explanation without changing its destination.
- Corrected text sizing and min-width behavior so service headings wrap by phrase instead of narrowing to one word per line. Cards stay in two columns on tablet and stack below 600px.
- Scoped sticky behavior to the actual site header. The Services section heading no longer overlaps its cards.
- Restyled Regional Presence country selectors, repaired their arrow icons, added accessible roadmap country chips, and kept the original wording, countries, addresses, and selector interaction.
- Collapsed tablet navigation below 921px so navigation links no longer compress; the existing mobile menu and Services mega menu remain usable.
- Verified the static build and JavaScript syntax. Browser review at the available 681px viewport confirmed the mobile menu, services card wrapping, normal section scroll, country selector interaction, and no visible clipping in the inspected sections. Desktop-width and small-phone screenshot review remain unavailable in the managed browser session.


## 2026-12-04 — V1.7 visual and responsive QA repair
- Fixed the Services directory and each service-detail page index so service names occupy the full available width, wrap as normal phrases, and use a consistent inline SVG arrow instead of a font glyph.
- Rebuilt the About and Regional Presence country selector sections with the existing regional node component, accessible pressed state, shared address selector behavior, and styled expansion-roadmap chips. Preserved the existing location wording and all six roadmap countries.
- Removed bright white address-card fills from the dark footer and improved address-text contrast and size.
- Replaced decorative arrow glyphs in page content with inline SVGs to avoid missing-font square symbols.
- Kept routes, approved copy, addresses, links, and selector behavior.
- Static build and JavaScript syntax validation passed. The managed browser was still serving a separate stale V1.6 preview instance after local source changes; viewport verification at 1440, 768, 390, and 360 px is not claimed.


## 2026-12-04 — V1.8 tablet and route-layout QA
- Added tablet-specific column handling for the three-address blocks on Regional Presence and Contact. The first two addresses use balanced columns and the third retains a full-width reading line; phone layouts continue to stack.
- Disabled sticky section-intro columns from 761–920px, where the primary navigation uses its expanded menu, preventing sticky content from competing with the header.
- Kept all route copy, addresses, selectors, links, navigation behavior, and the existing black/white/red identity.
- Static build and JavaScript syntax validation passed. Browser rendering remains unavailable for the current source: the local browser is a separate stale preview, while the hosted Site requires the owner's ChatGPT sign-in.


## 2026-12-04 — V1.9 neutral visual system
- Removed the red site-wide color tokens and replaced them with restrained charcoal and silver neutrals across navigation, active states, buttons, cards, icons, dividers, focus states, gradients, and decorative illustration lines.
- Recolored the audience feature panel from red to soft silver with dark text, and changed the vision section and primary actions to charcoal/white for contrast.
- Preserved all approved wording, facts, sections, routes, links, and interactions. Kept the existing logo and all approved image assets unchanged.
- Static build, JavaScript syntax, internal-link, route-count, and palette checks passed. Browser screenshot review at desktop and mobile widths remains unavailable because the hosted preview requires ChatGPT sign-in and the local browser is not connected to this source checkout.


## 2026-12-04 — V1.10 responsive hero typography
- Reduced the homepage hero headline from a 91px maximum to a 72px maximum and tightened its text measure and line-height.
- Reduced route-banner headlines from a 78px maximum to a 62px maximum.
- Set supporting copy to a consistent readable 16–18px range, with dedicated tablet and small-phone sizes so text wraps within the existing content areas.
- Preserved approved copy, layout intent, routes, links, imagery, logo, and interactions.
- Build and JavaScript syntax validation passed; visual review is pending preview deployment.


## 2026-12-04 — V1.11 hero scale review
- Reviewed the deployed V1.10 desktop capture and reduced the homepage headline maximum from 72px to 60px and route-banner headline maximum from 62px to 54px.
- Kept the existing tablet and phone breakpoints, with the supporting copy held at a readable 16–17px.
- Preserved all approved copy, layout intent, routes, links, imagery, logo, and interactions.
- Static build and JavaScript syntax validation passed. Deployed preview page access still requires ChatGPT sign-in.


## 2026-12-04 — V1.12 homepage Vision banner typography
- Reduced the Our Vision and Our Mission headings in the homepage dark banner to a 33–44px desktop scale and 30–36px on mobile.
- Kept the supporting copy, layout, content, links, and functionality unchanged.
- Static build and JavaScript syntax validation passed; the updated private preview is being deployed.


## 2026-12-04 — V1.13 audience section and banner typography
- Moved the existing Businesses we support section to follow Regional Presence, connecting the existing audience pathways with the Group's approved presence content.
- Recomposed the existing investor, multinational-company, and SME audience cards into a restrained horizontal editorial row with responsive mobile stacking; wording and service links are preserved.
- Reduced the live homepage Vision statement and Contact closing headline to smaller responsive sizes; supporting copy uses readable 16px body text.
- Preserved the remaining sections, facts, images, routes, and functionality. Static build and JavaScript syntax validation passed; private preview deployment is pending.


## 2026-12-04 — V1.14 remove decorative artwork
- Removed the homepage regional-coordination illustration while preserving its adjacent professional-network copy and all regional-presence content.
- Removed oversized translucent 360 watermarks, the Vision banner ring decoration, and the Contact banner’s angled decorative block.
- Kept the existing logo, approved wording, country information, routes, links, and interactions unchanged.
- Static build and JavaScript syntax validation passed. Hosted visual review remains behind the existing sign-in gate.


## 2026-12-04 — V1.15 visual and responsive QA
- Prevented section reveal animations from leaving content nearly invisible; content stays readable while retaining a subtle short lift transition.
- Balanced the Services and Regional Presence headline scales, widened the professional-network heading measure, and improved eyebrow, regional label, hero audience, and footer text readability.
- Preserved all routes, approved copy, facts, existing logo and imagery, navigation behavior, country selection, and links.
- Static build and JavaScript syntax validation passed; local browser review found the mobile country selector and Services menu working. Exact viewport emulation for 1440px, 768px, 390px, and 360px was not available in this managed browser session.

## 2026-12-04 — V1.16 complete visual redesign
- Replaced the accumulated stylesheet overrides with a coordinated black, white, charcoal, and neutral-gray design system across all 15 routes. The existing red mark remains unchanged; red site styling remains paused.
- Recomposed the homepage into a dramatic institutional hero and fact ledger, editorial company statement, dark services suite, regional presence, audience pathways, vision/mission, values, leadership, and closing contact section, using the existing sections and copy.
- Refined every secondary route with consistent title mastheads, readable content measures, clearer service navigation, regional selectors, team biographies, legal placeholders, and organized contact/footer layouts.
- Improved sticky header and mobile mega-menu behavior styling, responsive typography, grid collapse, button sizing, image/illustration framing, focus states, reduced-motion support, and section spacing.
- Fixed duplicate value-list ordinals and the associate-partner list counter while keeping its existing entries unchanged. Preserved the client-provided placeholder status for portraits and the enquiry backend.
- Static build, JavaScript syntax, route-target scan, and whitespace checks passed. Browser preview verified at the available 681px width; exact 1440px, 768px, 390px, and 360px browser viewport captures remain unavailable in this session.


## 2026-12-04 — V1.17 Services grid repair
- Corrected the Services benefit-card structure so its icon and arrow share a full-width top row, followed by a full-width title and description. This fixes the collapsed description column caused by a three-column grid applied to only three direct children, one of which already contained both icon and arrow.
- Kept the existing two-column desktop/tablet grid and single-column phone grid; service wording, order, destinations, icons, and other sections are unchanged.
- Static build, JavaScript syntax, and whitespace checks passed. The managed browser could not reopen the local preview under its URL policy, so updated visual checks at 1440, 768, 390, and 360 px are not claimed.

## 2026-12-10 — Simpler developer structure (no visual change)
- Page content moved out of JavaScript strings into plain HTML `<template>` blocks in `public/index.html`; header and footer stay as one shared copy.
- `public/app.js` is now routing only, driven by one `ROUTES` table: clear tab titles, section links, and redirects for removed pages (`#presence`, `#regional-presence`, `#privacy`, `#terms`); unknown hashes go to Home and the address bar is cleaned up.
- Removed the duplicate pre-rendered Home markup from `<main>` and the office addresses hard-coded in JavaScript (now `data-address` on the Regional Presence buttons).
- Removed about 166 unused CSS rules left from deleted pages. Screenshots of every route at 1440, 768 and 390 px match the previous version pixel for pixel.
- README rewritten with a where-to-edit guide and URL table.


## 2026-12-10 — Homepage redesign (light palette, Inter Display)
- Homepage re-laid out with a reference-inspired editorial style: centred hero with large display headline and wide illustration panel, About Us with highlighted promise card, Regional Presence cards with roadmap panel, Vision/Mission cards, Core Values cards.
- Light refined palette (warm white, sand, sage, soft sky) with a muted slate-blue accent. No red accents, no black sections, no homepage animation.
- Inter Display as primary font (loaded as Inter with optical size 32 from Google Fonts; "Inter Display" is used first if installed locally).
- Shared header restyled to match; shared footer changed from black to light sand.
- Homepage text is unchanged (verified word-for-word against the previous version). Services, Our Team and Contact Us pages not redesigned.
- Checkpoint tag before editing: checkpoint/pre-home-redesign-2026-12-10 (local) / parent commit 8f91157.

## 2026-12-10 — Services, Our Team, Contact Us restyled to match homepage
- Same light palette, Inter Display and button style as the homepage; CSS only, no markup or text changes.
- Light page title bands; services as heading-left / details-right rows; leadership bios with soft portrait panels; associate partners as a card grid; contact addresses as cards.

## 2026-12-10 — Footer back to black and white
- Per DP, the shared footer returns to the black-and-white design (logo in white); only its font follows the new Inter Display system. Team photo boxes stay as placeholders.


## 2026-12-11 — Modern UI redesign and client content compliance (`70f116c`)
- Hero with the red curves photo and white text; "GROUP" removed next to the logo; three-dot menu button on phones.
- Regional Presence and Core Values redesigned (black band with SVG motifs); black footer logo.
- Wording checked against the client Word file: footer tagline removed, footer description and "CFO & Financial Advisory Services" made exact, Quick Links and Current Presence corrected, Core Values headings keep their colons. Report: `docs/content-compliance-report.md`.

## 2026-12-11 — Services mega menu image cards, full-width footer (`060acf9`)
- The Services mega menu shows the seven services as equal cards: 4 columns on desktop, 2 on tablet, a compact list on phones. Keyboard, focus and Escape behaviour kept.
- Card photos are not added yet: the cards show a dark fallback, and the photo rules are commented out in `styles.css`.
- Footer is full width with square corners.

## 2026-12-11 — Services page header banner (`a9d503d`)
- Red banner image behind the Services page title with white text and a soft shade for readability; the short accent line above the title removed.

## 2026-12-11 — Homepage Services cards with 3D graphics (`6fa5ac8`)
- New homepage Services section after About Us: seven cards with the exact Word titles, each linking to its section on the Services page.
- Original red 3D graphics (transparent WebP, 12–28 KB each) in `public/assets/services-3d/`.
- 4 columns on desktop, 2 on tablet, 1 on phones; checked at 1440, 1024, 768, 390 and 360 px.

## 2026-12-11 — Developer handoff
- Added `docs/HANDOFF.md`, `docs/content-compliance-report.md` and the 3D graphics source in `tools/services-3d/`; README brought up to date.
- `.preview/` and the 3D render output are ignored by Git.

## 2026-12-12 — Layered gradient footer
- Footer rebuilt as a white square-cornered panel inside a full-width red-to-pink mesh gradient (#D71920, #A80D16, #EF5B62, #FFB7BB, #FCE0EA). No shadows, glass effects or animation.
- Gradient band above the panel: 80px on desktop, 56px at 1024px, 48px on tablet and phones; side and bottom frame 10–20px. The gradient meets the last page section directly.
- Email added at the top right (md@360fivegroup.com, as on the Contact page); logo, description and links unchanged; back-to-top kept.
- Checked at 1440, 1024, 768, 390 and 360 px: no overflow, 44px touch targets on phones, all footer links reach their pages.

## 2026-12-12 — Contact Us page header banner
- Red tile image (`public/assets/banners/contact-banner.webp`, 17 KB) behind the Contact Us title with white text, set up like the Services banner: a soft dark-red shade keeps the text readable (at least 4.8:1 at every width), and the short accent line is hidden.
