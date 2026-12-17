# components

Grouped by responsibility. Each component keeps its styles in a `.module.css` file beside it.

| Folder | What is in it |
| --- | --- |
| `layout/` | Shared on every page: `SiteHeader` + `MainNav` (Services menu, phone menu), `SiteFooter` + `FooterReveal` (curtain reveal) + `BackToTop`, `SkipLink`, `PageHero` (banner of Services, Our Team and Contact Us), page structure (`Container`, `Section`, `Grid`), and navigation behaviour (`LegacyHashRedirect`, `HistoryScroll`) |
| `home/` | Homepage sections in page order: `HomeHero`, `HomeAbout` (+ `ScrollMediaReveal`), `HomeServices`, `HomePresence` (+ `CountrySelector`, `RoadmapNames` for the Expansion Roadmap), `HomeBelief` (Vision and Mission, + `BeliefReveal`), `HomeValues` |
| `services/` | `ServiceDetail` (one service, data-driven) + `ServiceImage`, `ServicesClose` (closing Contact Us banner) + `HighlightMark` |
| `team/` | `TeamLeadership` + `TeamMember`, `TeamPartners` + `PartnerGrid`, `PartnerCard`, `PartnerPortrait` |
| `contact/` | `ContactDetails` (editorial contact layout, office columns, picture places) |
| `ui/` | Reusable design-system primitives: `Heading`, `Text`, `Eyebrow`, `Button`, `ButtonGroup`, `Card`, `CtaPanel`, `ServiceCard`, `PresenceCard`, `InfoPanel`, `ChipList`, `NumberedList`, `InlineLink`, `icons`, `CurrentYear`. See `ui/README.md` |
| `design-system/` | Helpers of the internal `/design-system/` reference page only (remove with that page before launch) |

Rules:
- Build sections from `layout/` and `ui/` components and the tokens in `src/styles/tokens.css` (see `docs/design-system.md`).
- Text comes from `src/data/`, unchanged. Never reword approved client text.
- A new colour, length or breakpoint must already exist in the reference `frontend/tests/reference/static-site/styles.css` (the design-token test enforces this), unless the owner approves a new one.
- Put a component in `ui/` only when it is genuinely reused; otherwise keep it in its page folder.
