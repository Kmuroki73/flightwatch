# Songa 3.0 / V40 Project Manifest

Release candidate built on 30 November 2026.

## Included

- `src/`: editable Songa 3.0 browser app, global design system and SEO shell.
- `dist/`: generated static route output, sitemap, robots, runtime config, icons and social preview image.
- `functions/`: Cloudflare Pages Functions for dynamic property SEO and listing sitemap augmentation.
- `supabase/`: the inspected V38 flight-search/WhatsApp function source, additive Homes/V40 migrations and local Supabase function config.
- `docs/`: deployment and schema references, historical Songa 2.0 material kept for reference only, and optional WhatsApp schema SQL.
- `design-reference/`: the latest supplied Stitch 49-screen archive.
- `.env.example`: placeholders for browser-safe deployment configuration; no private keys.

## Deployment shape

Cloudflare Pages project root is the repository root. Build with `npm run build`, publish `dist/`, and keep root `functions/` beside `dist/` so Pages Functions are included. Node.js 22 is specified in `.node-version`.

## Source lineage

Functional reference was the inspected `Kmuroki73/flightwatch:songa-v38-cloudflare` branch. V40 was built as a separate local project. No GitHub branch was pushed, no existing branch was overwritten, and no production deployment was triggered.

## Critical limitations

This is a comprehensive buildable release candidate, not a production-certified deployment. See `RELEASE_STATUS.md`, `DEPLOY_CLOUDFLARE_PAGES.md` and `SUPABASE_RELEASE.md` before release.
