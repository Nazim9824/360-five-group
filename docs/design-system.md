# Design system

The reusable building blocks for the Next.js pages: **tokens** (named colours, sizes and effects) and **components** (headings, buttons, cards, grids…).

**The rule:** nothing here is new design.
- Every colour, size, radius, shadow, gradient and breakpoint is copied from the approved static website (`frontend/tests/reference/static-site/styles.css`).
- Every component reproduces a pattern that already exists there.
- The tests check both (see "How it is protected" below).

**See it:** run `npm run dev`, then open http://localhost:3000/design-system/.
- That reference page shows every token and component, using approved text only.
- It is **not** linked from the site navigation and carries `noindex`.
- **Delete it before launch:** remove `src/app/design-system/`, `src/components/design-system/` and `src/data/design-system-samples.ts`, and the `design-system` tests.

---

## 1. Tokens (`src/styles/tokens.css`)

Tokens are CSS custom properties, for example `color: var(--color-grey-text)`.

There are two groups:
- **The static site's own tokens** (`--hx-…`, `--type-…`, `--gutter`, `--section-space`…). They are copied unchanged, including their responsive values at 1080, 760, 430 and 370 px. Do not rename them.
- **Design-system names** (`--color-…`, `--text-…`, `--radius-…`…). These name values the static site writes out by hand, so components can reuse them. Many point to an `--hx-…` token.

### Colour

| Token | Value | Used for |
| --- | --- | --- |
| `--hx-bg` | `#fbfaf7` | Page background (warm off-white) |
| `--hx-surface` / `--color-white` | `#ffffff` | White sections and panels |
| `--hx-ink` | `#1d232a` | Headings |
| `--hx-text` | `#4a515a` | Body text |
| `--hx-muted` | `#6c737b` | Secondary text |
| `--color-ink-strong` | `#111111` | Service cards, chips, info panel, focus rings |
| `--color-grey-text` | `#666666` | Regional presence text |
| `--hx-line` / `--color-border-soft` | `#e4e1db` / `#e5e5e5` | Dividers and outlines |
| `--hx-sky` / `--hx-sage` | `#e8eef3` / `#e9eee9` | Tinted panels (Vision, Mission, About highlight) |
| `--color-card` / `--color-card-hover` | `#F5F5F3` / `#efefec` | Home service cards and their hover state |
| `--color-band` / `--color-on-dark-muted` | `#080808` / `#b3b3b3` | Black Core Values band and its text |
| `--color-red`, `--color-red-deep`, `--color-red-bright`, `--color-pink`, `--color-pink-pale` | `#D71920` … `#FCE0EA` | **Only** in photos, banners, presence cards and the footer frame |

The reference page shows every colour token as a swatch.

### Typography: Inter Display

**Font.** Inter Display is self-hosted, in 5 weights. Regular, Medium and SemiBold are preloaded. The Bold file also covers weight 750 (the Services menu label and the numbered-list numbers), so 750 is drawn in Bold, as on the static site.

**Sizes.**
- Fixed sizes come from the static site's `--type-…` tokens.
- Fluid sizes use `clamp()`. They scale smoothly between phone and desktop, for example `--text-display` goes from 32 px to 56 px.
- Optical sizing ("opsz" 32) is applied to headings exactly where the static site applies it.

| Heading variant | Where it appears on the approved site |
| --- | --- |
| `display` | Home hero title |
| `page-title` | Inner page titles (Services, Our Team, Contact Us) |
| `section` / `section-inner` | Section titles (Home / inner pages) |
| `card` | Vision and Mission card titles |
| `service` | Numbered service titles on the Services page |
| `item`, `tile`, `person` | Core value titles, Contact address tiles, team member names |

Text variants: `lede`, `lede-page`, `lead`, `intro`, `large`, `medium`, `contact` (17px at every width, body line spacing; the Contact Us details), `relaxed`, `regular` and `promise`.

### Spacing, layout and breakpoints

**Page width and margins.**
- Content width: `--hx-content`, 1240 px.
- Side margins: `--gutter`, up to 72 px on wide screens, then 32, 22, 17 and 15 px as the screen narrows.

**Section and card spacing.**
- Vertical space between sections: `--section-y`, 64 → 120 px; `--section-y-band`, 56 → 88 px.
- Card padding: `--pad-card-lg`, `--pad-card-md` and `--pad-card-sm`.

**Breakpoints.** They are listed with their purpose in `src/lib/breakpoints.ts`.
- 1180, 1080, 1024 and 1023 px: desktop to tablet.
- 900 px: tablet portrait.
- 760, 600, 480, 430, 380 and 370 px: phones.

Every width is checked at **1440, 1024, 768, 390 and 360 px**.

### Borders, corners, shadows, gradients

- **Borders:** `--border-soft`, `--border-line`.
- **Corners:** `--radius-pill` (buttons), `--radius-card` (12 px), `--radius-panel` (16 px), `--radius-photo` (6 px).
- **Shadow:** `--shadow-menu`, used only by the Services drop-down menu.
- **Gradients:**
  - `--gradient-banner-shade`: keeps white text readable on banner photos;
  - `--gradient-photo-overlay`: menu photo cards;
  - `--gradient-footer-mesh`: red-to-pink footer frame.

### Focus (keyboard) and motion

- **Focus rings:**
  - `--focus-ring`: grey, 3 px;
  - `--focus-ring-card`: dark, 2 px;
  - `--focus-ring-on-image`: white, 2 px, for buttons on photos;
  - `--focus-ring-strong`.
- A ring appears only for keyboard focus (`:focus-visible`), never on mouse click, exactly as on the static site.
- **"Reduce motion" setting:** when the visitor turns it on, animations and smooth scrolling are switched off (`src/styles/base.css`).

---

## 2. Components

All components are in `src/components/`. Each has its own `.module.css` file, so its styles cannot leak into other parts of the page.

### Layout (`components/layout/`)

| Component | What it does |
| --- | --- |
| `Container` | Centres content at up to 1240 px, with the responsive side margin |
| `Section` | A page section. `tone`: `surface` (white), `bg` (off-white), `band` (black, centred white text) |
| `Grid` + `GridItem` | The static site's grids, by name (see below) |

| `Grid layout=` | Desktop | Becomes… |
| --- | --- | --- |
| `cards-4` | 4 service cards | 2 columns at 1023 px, 1 at 760 px |
| `cards-2` | Vision / Mission | 1 column at 900 px |
| `columns-3` | Core Values | 1 column at 760 px |
| `tiles-3` | Contact tiles | 1 column at 900 px |
| `split-about` | About (1.25 : 1) | stacked at 900 px |
| `split-45-55` (`-center`) | Regional presence, and the expansion roadmap below it | stacked at 900 px |
| `split-5-7` | Service details | stacked at 900 px |
| `split-4-8` | Team profile and biography | stacked at 760 px |
| `stack` | Vertical list with 20 px gaps | 16 px gaps at 430 px |

### Buttons and calls to action (`components/ui/`)

| Component | Variants | Notes |
| --- | --- | --- |
| `Button` | `light`, `outline-light` (on photos), `accent` (blue-grey pill); `size="compact"` (header "Contact Us") | Becomes a link when given `href` (accepts `aria-current="page"`, used by the header), otherwise a `<button>`. Arrow icon by default (`arrow={false}` to hide). Full width on phones (≤430 px). |
| `ButtonGroup` | | Centred row; stacks on phones |
| `CtaPanel` | | Closing call to action on the Services page: sage panel, lead text and one action |
| `InlineLink` | | Underlined link inside text (e.g. email addresses) |

### Cards and lists

| Component | Variants | Where it appears |
| --- | --- | --- |
| `Card` | `panel` (tones `sky`, `sage`), `feature`, `tile` | Vision/Mission, About highlight, Contact tiles |
| `ServiceCard` | | The four Home service cards (image, name, arrow; hover darkens) |
| `PresenceCard` + `InfoPanel` | | Regional presence country cards and the address panel |
| `ChipList` | | Country chips in the expansion roadmap (Home page) |
| `NumberedList` | `rows`, `cards` | Numbered points (01, 02…): service points on the Services page (`rows`), associate partners on Our Team (`cards`) |
| `Heading`, `Text`, `Eyebrow` | see Typography | Every page |
| `ArrowUpRight`, `ArrowRight` | | Decorative arrows (hidden from screen readers) |

---

## 3. Accessibility and keyboard behaviour

- Every link and button can be reached with **Tab** and shows a visible focus ring.
- Presence cards are real buttons. **Enter** or **Space** selects one; screen readers hear "pressed", and the address is announced.
- Buttons are at least 42 px tall. Presence cards are at least 184 px.
- Decorative icons and images are hidden from screen readers.
- The reference page passes the automated WCAG 2.2 A/AA check (axe-core) at all five widths.

---

## 4. How it is protected (tests)

| Test | What it proves |
| --- | --- |
| `tests/e2e/design-system.spec.ts` | Each component on the reference page has the **same computed styles** as the same element on the static site: fonts, colours, spacing, borders, corners, shadows and grid columns, about 70 pairs. Also checks the hover and keyboard-focus states, at all 5 widths. Includes the keyboard, touch-target and axe checks above. |
| `tests/unit/design-tokens.spec.ts` | Every colour, length and breakpoint in the design-system CSS **already exists** in the static `styles.css`. So a new, unapproved value fails the build. The static site's own tokens keep their values. |
| `tests/unit/design-system-content.spec.ts` | Every sample sentence on the reference page appears word-for-word in the static `index.html`. |

The static site is served on a second port (4311) during the tests, straight from `frontend/tests/reference/static-site/`, which is not changed.

---

## 5. Using it when migrating a section

1. Build the section from these components and tokens.
2. Copy approved text into `src/data/`, unchanged.
3. Need a value that does not exist yet? Copy it from `frontend/tests/reference/static-site/styles.css`, add a token to `tokens.css`, and the guard test will confirm it comes from the static site.
4. Compare screenshots with the static site at all five widths before approval.

---

## 6. Interactive preview without external hosting

`npm run build`, then `node scripts/make-preview-snapshot.mjs` writes a self-contained copy of the reference page to `preview-snapshot/`. This folder is ignored by Git.

**How the folder is prepared.** Next.js keeps its files in a folder called `_next`, and folders starting with `_` cannot be uploaded. The script renames it to `next` and makes every path relative.

**Where it can be viewed.** The folder can be uploaded as a **private** Claude artifact: an interactive page only the owner can open. Upload it only with the owner's approval.

**Limits.**
- Links to other pages do not work in the snapshot.
- The browser console shows harmless "not found" messages, because Next.js tries to pre-load those other pages.
