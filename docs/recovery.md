# Recovering earlier versions

Nothing historical was deleted from Git. Every earlier version stays recoverable from branches, tags and commits.

| What | Where |
| --- | --- |
| Original static website (V26), as approved | Branch `work/v26-design` (commit `5e550cf`) and `recovery/v26-baseline` (`3c29bd9`). An unchanged copy is also kept in `frontend/tests/reference/static-site/` as the test reference. |
| First Next.js migration | Branch `work/nextjs-migration` (`f366f71`) |
| Earlier UI redesign stage | Branch `work/nextjs-ui-redesign` (`540a753`) |
| Last version before the restructuring (old `site-v26/` layout, all UI updates up to 23) | Branch `work/engineering-refinement` at commit `44cd374`, and local tag `checkpoint/pre-repository-cleanup` |
| Each approved step | Commits on the branches above, plus local tags `checkpoint/…` |
| Old prototype `frontend/index.html`, old root `content/` and `design/` notes, `site-v26/README.md`, `VERSION-EXPORT.txt`, `.openai/hosting.json`, `scripts/build-site.mjs` | Removed from the working tree in the restructuring; still in every commit before it (for example `44cd374`) |

## How to look at or restore an old version

See a file as it was (nothing changes in your working copy):

```bash
git show 44cd374:site-v26/README.md
```

Open a whole old version in a separate folder:

```bash
git worktree add ../360-old-v26 work/v26-design
```

Bring one old file back into the current branch (then commit it):

```bash
git checkout 44cd374 -- site-v26/README.md
```

Never rewrite history or force-push to recover something: restore by checking out files or with `git revert`.

## Where things moved in the restructuring

| Before | After |
| --- | --- |
| `site-v26/web/` | `frontend/` |
| `site-v26/web/src/content/` | `frontend/src/data/` |
| `site-v26/web/src/components/sections/<page>/` | `frontend/src/components/<page>/` |
| `site-v26/web/src/components/sections/PageHero.*`, `components/routing/*` | `frontend/src/components/layout/` |
| `site-v26/public/` (static site) | `frontend/tests/reference/static-site/` (unchanged) |
| `site-v26/tools/services-3d/` | `frontend/scripts/services-3d/` |
| `site-v26/web/docs/*`, `site-v26/web/ENGINEERING_AUDIT.md` | `docs/` (`engineering-audit.md`) |
| `site-v26/content/` (Word document, approved-content.json) | `docs/content/` |
| `site-v26/docs/word-content-map.md`, `content-compliance-report.md` | `docs/content/` |
| `site-v26/docs/references/`, `site-v26/design/README.md`, `design/reference-direction.md` | `docs/design-references/` |
| `site-v26/assets/brand/` (logo sources) | `docs/brand/` |
| `site-v26/docs/HANDOFF.md`, `website-plan.md`, `CHANGELOG.md`, `versions/README.md`, `docs/content-and-design-rules.md` | `docs/history/` |
