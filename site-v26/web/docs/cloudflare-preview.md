# Future private preview: Cloudflare Pages + Cloudflare Access

**Status: planning document. Nothing has been created.**

So far there is:
- no Cloudflare project;
- no account connection;
- no DNS change;
- no Access policy;
- no deployment.

Each of those steps needs the owner's explicit approval at the time.

**Evidence level:** the Cloudflare details below come from general knowledge of Cloudflare Pages and Cloudflare Access. They could not be checked from the development environment, which cannot reach cloudflare.com. Every item marked **Confirm** must be checked in the Cloudflare dashboard during setup.

---

## 1. Separation from other projects

- **New, dedicated Cloudflare Pages project** for this site. Suggested name: `360five-site-preview`.
  - **Confirm** the name is allowed and available. The name becomes the `<project>.pages.dev` hostname, which is unique across Cloudflare, and Cloudflare may add a suffix if it is taken.
- It must be completely separate from **Two Eyes** and every other existing project:
  - its own Pages project;
  - its own Access application and Access policy;
  - no shared custom domain;
  - no shared environment variables;
  - no shared build settings.
- **GitHub access for Cloudflare:** when installing the Cloudflare GitHub app, choose **"Only select repositories" → `Nazim9824/360-five-group`**, never "All repositories".
  - If the app is already installed for Two Eyes, add only this repository and change nothing else.

## 2. Build settings

| Setting | Value |
| --- | --- |
| Git repository | `Nazim9824/360-five-group` |
| Framework preset | *None*: use the explicit settings below |
| **Root directory** | `site-v26/web` |
| **Build command** | `npm run build` (runs `next build` with telemetry disabled) |
| **Build output directory** | `out` |
| **Node.js version** | 22. `site-v26/web/.nvmrc` and `.node-version` say `22`; **Confirm** the build image reads them. Otherwise set the environment variable `NODE_VERSION` = `22.23.5`. |
| Dependency install | **Confirm** that Cloudflare runs `npm ci` automatically because `package-lock.json` exists. If it does not, use the build command `npm ci && npm run build`. |
| Environment variables | `NEXT_TELEMETRY_DISABLED=1` (also set by the build script; harmless to repeat). No secrets are needed. |
| Build watch paths (**Confirm** availability) | Include `site-v26/web/*`, so changes elsewhere in the repository do not trigger builds |

### Expected build result

`npm run build` must finish with all routes listed as static. `out/` then contains:
- `index.html`, `services/index.html`, `team/index.html`, `contact/index.html`;
- `404.html`, `robots.txt`, `_headers`;
- `fonts/`, `assets/`, `_next/`.

## 3. Branches and deployments

| Setting | Recommended value | Why |
| --- | --- | --- |
| **Production branch** | `work/nextjs-migration` | Its builds appear on the main `<project>.pages.dev` hostname. This is still a protected *preview* site: no custom domain is attached, so nothing is published to the public. |
| **Preview branches** | *Custom*: include only `work/nextjs-migration` (or *None*) | Stops other branches (`main`, `recovery/v26-baseline`, `work/v26-design`, future branches) from being built and deployed |
| **Custom domains** | **None** | The client's real domain is never connected to this project. Launching is a separate, explicitly approved step. |
| Automatic deployments | On, for the branch above only | Every approved push updates the preview |

### Preventing unintended production deployments

1. No custom domain on this project.
2. No DNS records point at it.
3. Only `work/nextjs-migration` builds.
4. Watch paths limit builds to `site-v26/web/`.
5. Every hostname is behind Access (section 4).
6. The site stays `noindex` until launch is approved.

Alternative, if each preview update should be an explicit action: use a dedicated branch (for example `preview/cloudflare`) as the production branch, and push to it only to publish a reviewed state.

## 4. Cloudflare Access (email allowlist)

Create **one self-hosted Access application** for this project only. In Zero Trust: Access → Applications → Add an application → Self-hosted.

| Field | Value |
| --- | --- |
| Application name | `360 Five Group site preview` |
| **Application domain 1** | `<project>.pages.dev` (the main hostname) |
| **Application domain 2** | `*.<project>.pages.dev`. Covers every preview hostname: branch aliases such as `work-nextjs-migration.<project>.pages.dev` and per-deployment URLs such as `a1b2c3d4.<project>.pages.dev`. |
| Session duration | 24 hours (or shorter) |
| Login method | One-time PIN sent by email (no extra identity provider needed) |
| **Policy** | Name `Allowed reviewers`; Action **Allow**; Include → **Emails** → the approved reviewer addresses only |
| Not allowed | No "Everyone", no email-domain-wide rules (unless explicitly approved), no Bypass policies, no service tokens |

> **Both hostnames are required.** Cloudflare Pages has a built-in "access policy for preview deployments" switch. As generally documented, it protects only the preview hostnames (`*.<project>.pages.dev`), **not** the main `<project>.pages.dev` hostname. **Confirm** this during setup, and make sure the Access application covers both domains above.

The owner provides the email allowlist at setup time. Do not store reviewer email addresses in the repository.

## 5. Verifying that unauthorised visitors are denied

Do this right after setup and after any change to Access. Record the results.

1. **Without logging in** (a private browser window, or `curl -sI`), every address below must redirect (HTTP 302) to a `*.cloudflareaccess.com` login page and **never return the site** (HTTP 200):
   - `https://<project>.pages.dev/`
   - `https://<project>.pages.dev/services/`
   - `https://<project>.pages.dev/fonts/LICENSE.txt` and one `/_next/static/…` file (assets too, not only pages)
   - `https://work-nextjs-migration.<project>.pages.dev/`
   - one per-deployment URL `https://<hash>.<project>.pages.dev/`
2. **With an email that is not on the allowlist:** the one-time PIN must not grant access.
3. **With an allowed email:** the site opens; direct links, refresh on `/services/`, Back/Forward and `/#services` forwarding all work.
4. After login, the response header `X-Robots-Tag: noindex, nofollow` is present.

If any check fails, switch the deployment off (Pages → Settings → pause automatic deployments) until it is fixed.

## 6. Search engine indexing

The site is protected in four layers:

| Layer | Where |
| --- | --- |
| Cloudflare Access login on every hostname | Section 4: crawlers cannot reach the pages at all |
| `X-Robots-Tag: noindex, nofollow` on every response | `public/_headers` → `out/_headers` |
| `<meta name="robots" content="noindex, nofollow">` on every page | `src/app/layout.tsx` |
| `robots.txt` with `Disallow: /` | `src/app/robots.ts` |

Do not post or share `pages.dev` links publicly. Remove the noindex layers only as part of an approved launch.

## 7. Rollback and updates

**Update a preview.**
1. Push the approved commit to `work/nextjs-migration`.
2. Cloudflare builds it, and the main preview hostname updates.
3. Each deployment also keeps its own permanent URL, which is useful for before/after comparison.
4. If a build fails, the previous deployment stays live.

**Roll back a preview.**
- In the Cloudflare dashboard: Pages → project → Deployments, choose an earlier deployment → **Rollback to this deployment**. **Confirm** the button name.
- Or with Git: `git revert` the change and push. Never rewrite pushed history.

**Fallback website.**
- The approved static site on `work/v26-design` stays unchanged and can be served exactly as before.

**Stop the preview entirely.**
- Pause deployments, or delete the Pages project and its Access application. Neither affects the repository.

## 8. Checklist for the setup session (needs the owner)

- [ ] Owner approves creating the Cloudflare project
- [ ] Which Cloudflare account: confirm it is the right one, and that nothing of Two Eyes is changed
- [ ] Project name
- [ ] Reviewer email allowlist
- [ ] Cloudflare GitHub app limited to `Nazim9824/360-five-group`
- [ ] Build settings (section 2), branch settings (section 3)
- [ ] Access application covering **both** hostnames (section 4)
- [ ] Denial tests passed (section 5) **before** any link is shared
- [ ] Results recorded in this document
