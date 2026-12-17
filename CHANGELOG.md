# Changelog

## 2026-12-17 — Repository restructuring
- The website application moved from `site-v26/web/` to `frontend/`; components grouped by page (`layout/`, `home/`, `services/`, `team/`, `contact/`, `ui/`); approved text folder renamed `src/content/` → `src/data/`.
- Documentation consolidated in `docs/`; new root `README.md`, `AGENTS.md` and `docs/recovery.md`.
- The original static site kept unchanged as the test reference in `frontend/tests/reference/static-site/`.
- Superseded historical copies removed from the working tree (recoverable from Git: see `docs/recovery.md`). No visual or behaviour change.

## 2026-12-03 — Project initialization
- Private repository connected.
- Initial planning and handoff documentation added.

Earlier website history: `docs/history/static-site-changelog.md`, and the commit messages of each UI update.
