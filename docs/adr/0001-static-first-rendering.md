# 0001 — Static-first rendering

**Status:** Accepted (BUILD_ORDER_01)

## Context

The portfolio is informational. It has no user accounts and no backend data, and it must be cheap to host.

## Decision

Use `output: "export"` in `next.config.ts`. `next build` prerenders every route to HTML in `out/`.
Content is read from the repository at build time.

## Consequences

- Any static host can serve the site. No application server runs in production.
- Dynamic routes (case studies, articles) must export `generateStaticParams`, and
  `dynamicParams` must stay `false`.
- Once images are added (BUILD_ORDER_02 or later), `next/image` needs `images.unoptimized: true` or a custom loader.
- Contact uses direct links (`mailto:` and profile URLs). There is never a form backend.
- Route handlers that run per request, middleware, ISR and request-time APIs (`cookies`, `headers`) are unavailable.
- `sitemap.ts` and `robots.ts` work as long as they are static (BUILD_ORDER_10).
- `next start` cannot serve an export, so browser tests run against `out/` using `scripts/serve-static-export.ts`.
