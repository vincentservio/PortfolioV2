# Deployment guide

How to build, host and check the portfolio. **Nothing here has been deployed, and no host has been chosen:
deployment needs your separate approval.** The site is a static export (`out/`): plain HTML, CSS,
JavaScript, fonts, images and media, with no server code, database or secrets. Any static host works if
it meets the requirements below.

## 1. Reproducible installation

- Use **pnpm 12** (the exact version is pinned in `package.json` → `packageManager`). pnpm downloads the
  pinned Node.js runtime (`devEngines.runtime`, 24.22.3) by itself.
- Install with the lockfile only: `pnpm install --frozen-lockfile`. The lockfile pins every package, and
  `pnpm-workspace.yaml` refuses package versions younger than 7 days (`minimumReleaseAge`) and denies
  install scripts by default (`allowBuilds`). Do not loosen either to make an install pass.
- `pnpm audit` reported no known vulnerabilities on 2026-12-10 (REVAMP_05 and REVAMP_05.1). CI's
  "Dependency audit" job runs it on every pull request and push to main. Do not deploy while it fails.

## 2. Production build and static export

```sh
pnpm content:release-check   # must exit 0: no placeholders or drafts
pnpm check                   # every quality check, the build and the browser tests
pnpm build                   # writes the static site to out/
```

**Build on Linux** (for example in CI, which runs Ubuntu). Next.js 16.4.6 names some prefetch payload
files incorrectly when it builds on Windows (QA-01). Navigation still works, because the client falls back
to the full page payload, but each page then makes 5–18 failing requests. A Linux build was verified in
REVAMP_05: it writes `out/projects/__next.projects.__PAGE__.txt` where the client asks for it, and the
prefetch test passes. The deployable artifact is the whole `out/` folder. Upload nothing else.

**Windows limitation (still open, REVAMP_05.1).** The defect is in Next.js 16.4.6, not in this project,
and it remains: a Windows build writes `__next.<segment>/__PAGE__.txt` folders where the client requests
`__next.<segment>.__PAGE__.txt` files. On Windows, `pnpm check` therefore reports the prefetch test as an
_expected_ failure (it passes on Linux); that annotation must stay until a Windows build names the files
correctly. Windows builds are for local preview only. Re-check after any Next.js upgrade: if a Windows build
passes the prefetch test, the expected-failure annotation in `tests/e2e/static-export-server.spec.ts` must be
removed (Playwright fails an expected failure that passes, so the change cannot go unnoticed).

## 3. Host requirements

| Requirement                                                                                                            | Why                                                                  | How to check after deployment                                                |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **HTTPS** with a valid certificate, HTTP redirected to HTTPS                                                           | Privacy, integrity, HSTS                                             | `http://` redirects; the browser shows a secure connection                   |
| **Extensionless routes**: `/projects` serves `out/projects.html`; `/projects/<slug>` serves `out/projects/<slug>.html` | The export writes `name.html` files, and every link is extensionless | Open `/resume` and a case study directly in a new tab                        |
| **Custom 404**: unknown paths serve `out/404.html` **with status 404**                                                 | Honest status for search engines; the designed page for visitors     | `/does-not-exist` shows the 404 page; the network panel says 404             |
| **No directory listing**, no access outside `out/`                                                                     | Nothing else is public                                               | `/_next/` returns 404 or 403                                                 |
| **HTTP Range requests** (`206 Partial Content`) for media                                                              | Video seeking; Safari will not play video without it                 | Seek a recording, or `curl -I -H "Range: bytes=0-1" <video url>` returns 206 |
| **Correct content types**                                                                                              | Browsers refuse or mis-handle files with the wrong type              | See the table below                                                          |

| Extension                                 | Content-Type                                            |
| ----------------------------------------- | ------------------------------------------------------- |
| `.html`                                   | `text/html; charset=utf-8`                              |
| `.txt` (Next.js payloads, `LICENSES.txt`) | `text/plain; charset=utf-8`                             |
| `.js` / `.css`                            | `text/javascript` / `text/css`                          |
| `.woff2`                                  | `font/woff2`                                            |
| `.svg`                                    | `image/svg+xml`                                         |
| `.webp` / `.png` / `.jpg` / `.gif`        | `image/webp` / `image/png` / `image/jpeg` / `image/gif` |
| `.mp4` / `.webm`                          | `video/mp4` / `video/webm`                              |
| `.vtt`                                    | `text/vtt`                                              |
| `.pdf`                                    | `application/pdf`                                       |

Most static hosts (Cloudflare Pages, Netlify, Vercel, GitHub Pages, an S3/CloudFront setup with
rewrites) can meet these; check extensionless routes and the 404 status on the one you choose.

## 4. Security headers

The site needs no cookies, forms, third-party scripts, fonts or analytics, so it can send strict headers.
Apply them to every response:

```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
X-Frame-Options: DENY
Cross-Origin-Opener-Policy: same-origin
```

- `'unsafe-inline'` is needed for scripts because the static export inlines Next.js's page data and
  bootstrap scripts, whose content (and so any hash) changes with every build; and for styles because
  `next/image` writes small `style` attributes. No `'unsafe-eval'` is needed.
- See §7 for how this policy was verified.
- Add `includeSubDomains` to HSTS only if every subdomain of your domain serves HTTPS. Consider `preload`
  only after the domain has served HSTS without problems.
- If you later add an external service (analytics, a form, embedded video), the policy must name it.

On hosts that read a `_headers` file (Cloudflare Pages, Netlify), the same headers go under `/*`. On
others, use the host's header settings. Keep the file out of `public/` unless the host requires it there.

## 5. Caching

| Path                                  | Cache-Control                         | Why                                                                        |
| ------------------------------------- | ------------------------------------- | -------------------------------------------------------------------------- |
| `/_next/static/*`                     | `public, max-age=31536000, immutable` | File names contain a content hash                                          |
| HTML pages and `*.txt` payloads       | `public, max-age=0, must-revalidate`  | Updated on every deployment, under the same name                           |
| `/images/*`, `/videos/*`, `/resume/*` | `public, max-age=86400` (one day)     | Names are not hashed; give a replaced file a new name to update it at once |

## 6. Custom domain

1. Choose and buy the domain yourself (no domain or plan has been selected).
2. Point it at the host with the records the host gives you (usually a CNAME, or A/AAAA records for the
   apex domain), and let the host issue the TLS certificate.
3. Redirect the other form (`www` or the apex) to the one you use, and HTTP to HTTPS.
4. Update `content/copy/common.yaml` only if a page needs the absolute address (none does today).

## 7. Verification already done (REVAMP_05, local)

- The export was built on Linux (Docker `node:24-bookworm`): frozen install, content validation and build
  exit 0, and the prefetch payloads are named correctly.
- The CSP above was applied to every response of the owner-content export in Chromium, Firefox and
  WebKit (Playwright): every route rendered and hydrated, client navigation worked, and no CSP
  violation was reported. The result is recorded in `docs/reviews/REVAMP_05_REPORT.md`.
- The local preview server (`pnpm serve:export`) now answers Range requests like a static host, so video
  seeking is tested.
- REVAMP_05.1: the first-visit font shift is fixed (Overview lab CLS 0.21 → 0.002 at 1440 × 900). Fonts are
  self-hosted and preloaded; nothing is fetched from a font service, so the CSP's `font-src 'self'` holds.
  Cache `/_next/static/media/*.woff2` as immutable (section 5).

## 8. Post-deployment smoke test

On the real address, on a desktop browser and a phone:

- [ ] Every page in the navigation opens; reload each one directly (extensionless routes).
- [ ] `/does-not-exist` shows the 404 page with status 404.
- [ ] The response headers above are present (browser network panel, or `curl -I https://<domain>/`).
- [ ] The browser console shows no errors or CSP violations on the Overview, a case study, a
      demonstration and the résumé.
- [ ] No failing (`4xx`) requests in the network panel, including `__next.*.txt` payloads.
- [ ] Fonts, the portrait and technology logos load; `/images/technologies/LICENSES.txt` opens.
- [ ] A recording (if any) plays and seeks; captions can be turned on; the résumé PDF (if any) downloads.
- [ ] The résumé prints cleanly (Print preview).
- [ ] Contact links open the right destinations.
- [ ] `http://` redirects to `https://`.

## 9. Decisions still open (owner)

- The host, the domain, and whether the site has a `www` form.
- Whether to keep the Next.js, Tailwind CSS and Buildkite logos ([TECHNOLOGY_LOGOS.md](design-v2/TECHNOLOGY_LOGOS.md)).
- When to deploy: release check exits 0, content approved, and deployment authorized.
