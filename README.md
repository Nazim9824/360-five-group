# 360 Five Group — Corporate Website

Private client website for 360 Five Group: cross-border business consulting and corporate services across ASEAN and India. Four pages (Home, Services, Our Team, Contact Us), built with Next.js (App Router) as a static export. No backend, database, form or login.

- **Active development branch:** `work/engineering-refinement` (restructuring work: `work/repository-cleanup`).
- **Never changed directly:** `main` and `recovery/v26-baseline`.
- **Rules for anyone (person or AI) working here:** [`AGENTS.md`](AGENTS.md).

## Repository structure

```
360-five-group/
├── README.md               ← this file
├── AGENTS.md               ← permanent development rules (read first)
├── CHANGELOG.md
├── docs/                   ← project documentation (see "Documentation" below)
│   ├── content/            ← client Word document (source of truth), content map, compliance report
│   ├── brand/              ← original logo source files
│   ├── design-references/  ← design reference images and Figma link
│   └── history/            ← records of the original static site and earlier plans
└── frontend/               ← the website (Next.js application)
    ├── package.json, package-lock.json, .nvmrc, next.config.ts, tsconfig.json,
    │   eslint.config.mjs, playwright.config.ts
    ├── README.md           ← detailed developer reference
    ├── public/
    │   ├── assets/         ← images (see "Images and content")
    │   ├── fonts/          ← Inter Display (self-hosted) + licence
    │   └── _headers        ← hosting headers (noindex)
    ├── scripts/            ← dev server wrapper, static server, preview snapshot, services-3d/ (3D graphics tool)
    ├── src/
    │   ├── app/            ← routes (pages), layout, metadata
    │   ├── components/     ← layout/, home/, services/, team/, contact/, ui/, design-system/
    │   ├── data/           ← approved website text as typed data
    │   ├── lib/            ← routes, legacy links, metadata, breakpoints, small helpers
    │   └── styles/         ← fonts.css, tokens.css (design tokens), base.css, foundation.css
    └── tests/
        ├── unit/           ← content and code checks
        ├── e2e/            ← browser tests at 1440, 1024, 768, 390 and 360 px
        └── reference/static-site/  ← the original approved static website, unchanged (test reference)
```

## Install and run

Requirements: [Node.js 22](https://nodejs.org) and Git.

```bash
cd frontend
```

```bash
npm ci
```

```bash
npm run dev
```

Open http://localhost:3000. On Windows PowerShell, if `npm` is blocked, use `npm.cmd` (for example `npm.cmd run dev`).

## Build and test

| Command (inside `frontend/`) | What it does |
| --- | --- |
| `npm run build` | Production build and static export to `frontend/out/` |
| `npm run serve` | Serves `out/` locally like a static host |
| `npm run typecheck` | Strict TypeScript check |
| `npm run lint` | ESLint |
| `npm test` | All tests (needs a build first; on a new machine run `npx playwright install chromium` once) |
| `npm run verify` | Everything: typecheck, lint, build, tests |

## Where each page is

| Page | Route | Page file | Sections |
| --- | --- | --- | --- |
| Home | `/` | `frontend/src/app/page.tsx` | `frontend/src/components/home/` |
| Services | `/services/` | `frontend/src/app/services/page.tsx` | `frontend/src/components/services/` |
| Our Team | `/team/` | `frontend/src/app/team/page.tsx` | `frontend/src/components/team/` |
| Contact Us | `/contact/` | `frontend/src/app/contact/page.tsx` | `frontend/src/components/contact/` |
| Shared layout | all | `frontend/src/app/layout.tsx` | `frontend/src/components/layout/` (header, menus, footer, page banner) |

Reusable building blocks (buttons, headings, text, cards…) are in `frontend/src/components/ui/`. A guide to every component is in [`frontend/src/components/README.md`](frontend/src/components/README.md).

## Images and content

- **Text:** `frontend/src/data/` (one file per page plus `navigation.ts`, `services.ts`, `site.ts`). Text must match the client Word document in `docs/content/source/` word for word.
- **Images:** `frontend/public/assets/`:
  - `360five-mark*.webp`: logo
  - `hero/`, `banners/`, `presence/`: backgrounds
  - `about/`: About Us picture (temporary)
  - `services-3d/`: service illustrations (made with `frontend/scripts/services-3d/`)
  - `values/`: Core Values icons
  - Team portraits: none yet. Add them as `team/` once the client supplies them.
- **Replacing an image:** keep the same file name and a similar size (WebP), or update the path in the component that uses it. Then run the tests: some check that approved images are unchanged.
- **Fonts:** `frontend/public/fonts/`.

## Design system rules

- Colours, sizes and breakpoints come from `frontend/src/styles/tokens.css` and the approved reference stylesheet. A test rejects values that are not part of the approved design.
- Reuse `ui/` and `layout/` components before creating new ones.
- Details: [`docs/design-system.md`](docs/design-system.md).

## Documentation

| Document | About |
| --- | --- |
| [`AGENTS.md`](AGENTS.md) | Rules for all development work |
| [`frontend/README.md`](frontend/README.md) | Architecture, commands, dependencies, tests, accessibility |
| [`docs/design-system.md`](docs/design-system.md) | Tokens and components |
| [`docs/pending-decisions.md`](docs/pending-decisions.md) | Open decisions and pending tasks for the owner |
| [`docs/release-checklist.md`](docs/release-checklist.md) | Launch checks and blockers |
| [`docs/cloudflare-preview.md`](docs/cloudflare-preview.md) | Planned private preview hosting (not set up) |
| [`docs/recovery.md`](docs/recovery.md) | How to recover earlier versions |
| [`docs/engineering-audit.md`](docs/engineering-audit.md) | Engineering audit record |
| [`docs/content/`](docs/content/) | Client Word document, content map, content questions |

## Pending development tasks

See [`docs/pending-decisions.md`](docs/pending-decisions.md). In short: 404 page wording, leadership portraits, the three "Unknown" associate partners, client spelling questions, the Contact Us and About Us pictures (grey placeholders and a temporary picture), hosting and launch, and removing the internal `/design-system/` page before launch.
