# components/sections

Page sections, migrated one at a time from the approved static site. Migrated (the complete homepage): `home/HomeHero`, `home/HomeAbout`, `home/HomeServices`, `home/HomePresence` (+ `CountrySelector`), `home/HomeBelief` (Vision and Mission), `home/HomeValues` (Core Values); the Services page: `PageHero` (banner header: Services or Contact banner), `services/ServiceDetail` (one service, data-driven), `services/ServicesClose`; the Our Team page: `team/TeamMember` (one leader, data-driven), `team/TeamLeadership`, `team/TeamPartners`, with `PageHero` (Our Team banner, introduction below it); the Contact Us page: `PageHero` (Contact banner), `contact/ContactDetails` (company name, the three address tiles, email, website link and Email button; no form, as on the static page).
All four pages are migrated.

Rules:
- Build each section from the design-system components in `layout/` and `ui/`
  (see `docs/design-system.md`).
- Keep the static site's HTML elements and order (headings, lists, links, buttons).
- Text comes from `src/content/`, unchanged.
- Styles no component covers: copy them from `site-v26/public/styles.css` unchanged, into the
  section's own `.module.css`.
- Screenshot-compare each migrated section with the static site at 1440, 1024, 768, 390 and 360 px.
