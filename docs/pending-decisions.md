# Pending decisions (for the project owner)

Nothing here has been changed on the website. Each item waits for the owner's approval, and for
client-provided content where noted. The client's Word document stays the only source of website text.

## 1. 404 page wording (proposal, not on the site)

Today `/404.html` is a technical placeholder: "Page not found", a dashed notice "Technical
placeholder." and a link to Home (`src/app/not-found.tsx`, styled by `src/styles/foundation.css`).

Proposed replacement, built only from existing components and existing approved labels, for approval:

| Part | Proposed text | Source |
| --- | --- | --- |
| Header (plain page header, as on Our Team) | **Page not found** | already on the placeholder |
| Text | The page you are looking for is not available. | new wording: needs approval |
| Buttons | **Home** · **Contact Us** | existing approved navigation labels |

Alternatives: keep only the title and the Home button (no new sentence), or ask the client for
wording. Once approved, `foundation.css` can be deleted.

## 2. Leadership portraits require launch confirmation

The owner approved the two connected full-width profile banners for Michele Koah and Babulal,
using the original supplied black and red design artwork. The artwork is saved under
`frontend/public/assets/team/` and is approved for private review. Confirm the pictured people
and permission to publish, and replace any temporary portraits with final client-approved photos
before launch. Original Word biographies remain in `src/data/team-page.ts`.

## 3. "Unknown" associate partner placeholders

Three of the eleven Associate Partners are placeholders in the Word document and on the site:
"Ms. Unknown (Thailand)", "Mr. Unknown (Phillipines)", "Mr. Unknown (Indonesia)" (paragraphs 125–127).
The Our Team text says "supported by **six** associate partners", but the list has eleven entries
(eight named, three placeholders). Needed: the names (or a decision to remove those entries) and the
correct count.

## 4. Spelling and wording questions in the approved content

Kept exactly as approved; listed so the client can confirm or correct them:

| Where | Text as approved | Question |
| --- | --- | --- |
| Home, Our Mission | "**estimeed**" | probably "esteemed" |
| Services, Compliance & Regulatory Services | "Legal **Servcies**", "Tax **Servcies**" | probably "Services" |
| Contact Us, India address (paragraph 138) | "Beside Divya Bhaskar **Presss**, " | probably "Press" |
| Our Team, partners (paragraph 126) | "Mr. Unknown (**Phillipines**)" | elsewhere the site writes "Philippines" |
| Several address lines | end with a space, and "Sangkat Tonle Bassac," ends with a non-breaking space | invisible; kept as approved |

Grammar, consistency and punctuation questions (Our Mission sentence, Michael Koh's incomplete
sentence, regional network versus presence, the two expansion lists, colons and full stops) are listed
in full in [`../../docs/content-compliance-report.md`](../../docs/content-compliance-report.md),
section 4. The static README also lists the corporate entity name, email address and professional
credentials as open questions.

Footer placeholders stay hidden, as on the static site: phone numbers (+65 / +91 / +855 "XXXX"),
the LinkedIn address and the UEN. Privacy Policy and Terms & Conditions links are hidden too, and
their old addresses lead to Home, until the client provides those pages.

## 5. Contact Us has no submission backend

The approved Contact Us page has no form, so none was built. Visitors use the Email button or the
email address (`mailto:md@360fivegroup.com`, which opens their own mail app). A form would need
client-approved wording, a privacy notice, and a form service or server hosting (the site is a static
export with no server code). Not planned without approval.

## 6. Preview and hosting limitations

- **Claude artifact previews are review snapshots, not the website.** The artifact viewer refuses the
  `_next/` folder that every Next.js export uses, and framework scripts are left out of every preview.
  A small hand-written stand-in script runs the menus, links between pages and other interactions,
  and each page is a separate file, so moving between pages reloads.
- **A real private preview** of the actual Next.js build needs a static host with access control
  (planned: Cloudflare Pages with Cloudflare Access). Not set up; needs the owner's approval and
  step-by-step setup on the owner's account.
- **Host requirements:** serve `404.html` for unknown addresses; serve the site from the domain root
  (asset paths start with `/`); keep trailing-slash addresses (`/services/`). Old `/#…` links are
  redirected by a small script in the browser (hosts cannot see the `#` part).
- **Search engines are blocked on purpose until launch:** `public/_headers` (X-Robots-Tag),
  `src/app/robots.ts` (disallow all) and the page metadata (`robots: noindex`). All three must be
  changed together, only at an approved launch.

## 7. Exclude before public release

| Item | Why |
| --- | --- |
| `src/app/design-system/` (exported as `/design-system/`), `src/components/design-system/`, `src/data/design-system-samples.ts`, `tests/e2e/design-system.spec.ts` | Internal design-system reference page; not linked, but reachable by its address. `docs/design-system.md` can stay as documentation. |
| `src/components/layout/Container.tsx` + its CSS | Used only by the design-system page. |
| `src/styles/foundation.css` and the placeholder `not-found.tsx` | Replace with the approved 404 page (item 1). |
| `scripts/make-preview-snapshot.mjs` | Review-snapshot tool; never part of the exported site. |
| The search-engine blocks (item 6) | Lift only at an approved launch. |

The full release checklist, with the final audit results and launch-only tasks, is in
[`release-checklist.md`](release-checklist.md).

## 8. Approved Services carousel — pending testing

The owner approved the seven-service carousel on 18 December 2026. TypeScript, lint, the
Next.js production build and 15 targeted content/navigation unit tests passed. The actual
private build was checked interactively for desktop mouse dragging, snap centering, pagination,
keyboard navigation and service deep links. Responsive card sizing and content fit were checked
at 1440, 1024, 768, 390 and 320 px iframe widths without clipping or page overflow.

The updated Playwright end-to-end specifications are included but the automated browser suite
was not run successfully: Chromium installation was blocked by the environment. Native touch
swipe on a physical mobile device and automated end-to-end/accessibility verification remain
pending. Do not treat these as completed tests.


## 9. Temporary associate-partner portraits and pending photo checks

The eleven images in `frontend/public/assets/team-temporary/` are AI-generated placeholders for private design review. They are not verified likenesses of the named partners. Replace each with a client-approved photograph and publication permission before any public release.

The Contact Us country-photo boxes were checked for desktop hover cycling, independent operation, pointer-leave reset and square dimensions. Mobile tap-to-toggle and physical-device touch behaviour have not been verified; keep those checks pending.
