# components/sections

Page sections, migrated one at a time from the approved static site. Migrated: `home/HomeHero`, `home/HomeAbout`, `home/HomeServices`, `home/HomePresence` (+ `CountrySelector`).
Still to come, e.g.
`VisionMission`,
`CoreValues`, `PageHero` (Services / Contact banners), `ServiceDetail`, `TeamMember`,
`ContactAddresses`.

Rules:
- Build each section from the design-system components in `layout/` and `ui/`
  (see `docs/design-system.md`).
- Keep the static site's HTML elements and order (headings, lists, links, buttons).
- Text comes from `src/content/`, unchanged.
- Styles no component covers: copy them from `site-v26/public/styles.css` unchanged, into the
  section's own `.module.css`.
- Screenshot-compare each migrated section with the static site at 1440, 1024, 768, 390 and 360 px.
