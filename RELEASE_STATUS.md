# Songa 3.0 / V40 — Release Candidate Status

Date: 30 November 2026

## Source lineage

- Functional reference: `Kmuroki73/flightwatch`, branch `songa-v38-cloudflare`.
- The inspected V38 branch is 17 commits ahead of `main`; the open V38 Homes PR was not merged as part of this work.
- Visual reference: latest supplied Stitch archive, 49 screens.
- Historical source reference: `Songa-AI-2.0-AI-Hero-Updated.zip`.
- This release candidate was created as a separate local project. No GitHub commit, branch push, Supabase deployment or Cloudflare production deployment was made.

## Implemented in this package

- Responsive Songa 3.0 traveller application and public landing pages.
- Flight search through the existing `flight-search` Supabase Edge Function contract.
- Flight Watch uses `flight_watches` and `flights`, aligned with the inspected V38 adapter.
- Songa AI client uses the existing `songa-ai-assistant` function; historical Songa 2.0 AI code is not deployed over it.
- SongaHomes discovery for Kenya and international locations, short stays and longer rentals, with destination/county, property-type, currency-aware price, bedrooms and guest-capacity filters.
- Free host listing form, image uploads, host workspace and enquiry management.
- Restricted internal Homes administration and moderation, including manually entered listings and featured placements.
- Plan B / other affiliate configuration points and source attribution without assuming an API or importing unauthorised inventory.
- Partner lead and verified-revenue attribution; clicks and enquiries are not treated as earnings.
- Traveller preferences, optional GA4 consent choice and WhatsApp linking interface.
- SEO static route pages, per-route metadata/canonical, JSON-LD, OG metadata, robots, sitemap, dynamic published-property metadata and listing sitemap extension using Cloudflare Pages Functions.

## Automated checks performed

- JavaScript syntax checks for the browser app, build/dev/preview scripts and Cloudflare Pages Functions.
- Required-file and key integration-marker checks.
- Migration scan for destructive `DROP TABLE`, `TRUNCATE TABLE` or `DELETE FROM` statements in the V40 migration.
- Production build generated to `dist/`.
- Static preview HTTP checks for key routes and public assets.
- SEO checks for indexable public pages, noindex account/admin pages and sitemap exclusions.
- Cloudflare Pages Function smoke tests with mocked Supabase responses for dynamic property metadata and sitemap injection.

A real browser visual/end-to-end session could not be completed in the build environment because Chromium navigation to the local preview was blocked. No live Supabase login, real AeroAPI query, Twilio message, Plan B affiliate conversion, GA4 hit, AdSense delivery or production deployment is claimed as verified.

## Before production

1. Verify current Supabase migration history. Apply the V38 Homes migration only if absent, then review/apply the V40 marketplace migration and traveller-profile migration. Review optional WhatsApp storage only if the two required tables do not already exist.
2. Provision the real SongaHomes admin user in `songa_homes_admins` using the SQL in `SUPABASE_RELEASE.md`.
3. Configure browser-safe Supabase URL and anon/publishable key as Cloudflare build variables, plus `SUPABASE_URL` and `SUPABASE_ANON_KEY` for Pages Functions.
4. Verify the live `flight-search`, `songa-ai-assistant` and `whatsapp-link` functions against the existing project. Do not replace a working deployed function without comparison and a rollback plan.
5. Confirm a true background Flight Watch scheduler/webhook and notification delivery path. A saved watch record is not evidence of continuous monitoring.
6. Configure approved Plan B and other affiliate URLs/feeds only after campaign approval and terms are confirmed.
7. Import the existing Kwako property records through a reviewed export/import after deduplication and mapping. No property inventory is fabricated or silently imported in this package.
8. Configure GA4 only if desired; analytics loads after explicit optional analytics opt-in. It does not provide advertising consent.
9. Keep AdSense disabled until account approval and a compliant certified consent-management platform are configured for the required markets.
10. Deploy a Cloudflare Preview, perform the acceptance checklist in `DEPLOY_CLOUDFLARE_PAGES.md`, and promote only after owner approval.

## Release designation

**Comprehensive buildable release candidate — not yet production-certified.**

## V40.3 personalised Journey Intelligence sidebar (1 Dec 2026)

- Added Flights, Stays, Carpooling and Cargo in the left service rail. Carpooling/Cargo display a clear coming-soon state until configured destinations exist.
- Added Android and iOS app destinations, configured with optional browser-safe `VITE_ANDROID_APP_URL` / `VITE_IOS_APP_URL` variables; they remain clearly marked coming soon until official store links are populated.
- Added My Flights list from the existing private Supabase `flight_watches` data.
- Added a host sign-up/list-property call-to-action linking to the existing Host Studio registration flow.
- Stay recommendations rank real published inventory using saved traveller preferences, watched-flight destination cities, recent stay searches and viewed stay types. Recent browsing preference signals are stored locally on the current browser/device; no new Supabase table or secret is required.
- Ratings are not displayed because the current SongaHomes schema has no verified rating/review source. Featured and partner inventory retains its explicit labelling.
