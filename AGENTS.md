# AGENTS.md — development rules for 360 Five Group

Permanent guidance for every developer and AI builder working in this repository. Read it before any change.

## Project
- Corporate website, four pages: Home, Services, Our Team, Contact Us. The application is in `frontend/` (Next.js App Router, static export, TypeScript strict, CSS Modules). No backend, database, authentication or form.
- Repository layout and where each page and component lives: `README.md`.

## Branches and Git
- Never modify, merge into or push to `main` or `recovery/v26-baseline`. Leave the other historical branches (`work/v26-design`, `work/nextjs-migration`, `work/nextjs-ui-redesign`) unchanged.
- Work on the agreed development branch (currently `work/engineering-refinement`; restructuring on `work/repository-cleanup`).
- No force-push and no history rewriting. Undo with `git revert`.
- Do not push, merge or deploy without the owner's explicit approval. Make a local commit and a local checkpoint tag (`checkpoint/<name>`) for each approved step.
- Never commit secrets, credentials, personal email addresses, `.env` files, build output, screenshots, test reports or temporary files.

## Content
- The client Word document (`docs/content/source/`) is the only source of website text. Never invent, reword, shorten, correct or translate client text. Open questions go to `docs/content/content-compliance-report.md` or `docs/pending-decisions.md`.
- Website text lives in `frontend/src/data/`, tied to Word paragraph numbers (`source`).

## Code
- Page files (`frontend/src/app/**/page.tsx`) only compose sections and set metadata. Sections live in the page's component folder (`components/home/`, `services/`, `team/`, `contact/`); shared parts in `components/layout/`; reusable primitives in `components/ui/`.
- Use the design tokens and existing components. A new colour, length or breakpoint needs owner approval; the design-token test enforces the approved set.
- Keep static export compatibility: no API routes, server actions, middleware, cookies or Next.js redirects, rewrites or headers.
- Keep URLs, anchors and old hash links working (`src/lib/routes.ts`, `src/lib/legacy-hash.ts`).
- Do not add dependencies or animation libraries without approval. Do not force incompatible dependencies or suppress warnings.
- Prefer simple, readable code. Do not add empty folders or abstractions that are not needed.
- Animations must respect `prefers-reduced-motion`, stay readable without JavaScript, and not hijack scrolling.

## Tests
- Run in `frontend/`: `npm run typecheck`, `npm run lint`, `npm run build`, then the targeted tests (`npx playwright test <files>`). Run the whole suite (`npm test`) for larger changes.
- Never weaken, skip or delete a test to make it pass. If an approved design change makes a test outdated, update it, explain why, and keep equal or stronger coverage. Approved departures from the original static site are recorded in `frontend/tests/e2e/approved-changes.ts`.
- `frontend/tests/reference/static-site/` is the original approved static website used as the test reference. Never edit it.

## Workflow for a UI update
1. Change only what was asked, and preserve everything else.
2. Verify at the requested widths (1440, 1024, 768, 390, 360 px) and run the targeted tests.
3. Commit locally and add a checkpoint tag.
4. Update the owner-only previews, send screenshots or a recording, and ask for approval.
5. Push only after the owner's explicit approval, then confirm the protected branches are unchanged (`git ls-remote`).

## Reporting
- The owner is a UI/UX designer, not a developer: report in plain language, step by step, briefly.
- Say plainly what was verified, what failed and what was skipped.
