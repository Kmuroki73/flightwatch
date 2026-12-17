# Songa 3.0 — V40 Release Candidate

**Know your journey. Find your stay. Travel smarter.**

Songa 3.0 brings together flight intelligence, traveller assistance and SongaHomes — a free-to-list accommodation discovery marketplace for Kenya and international destinations.

## What is in this release

- Premium, responsive Songa application with aviation and hospitality visual themes.
- Flight number/date search through the existing Supabase `flight-search` Edge Function.
- My Journeys / Flight Watch using the current `flight_watches` → `flights` relationship. It does not use the historical `watched_flights` table.
- Songa AI interface connected to the existing `songa-ai-assistant` function when deployed and configured.
- SongaHomes discovery, property details, county/location filters and host enquiries.
- Free host listing submission and owner workspace.
- Restricted SongaHomes admin workspace for manual inventory, moderation and featured listings.
- Plan B/affiliate hand-off fields, source attribution and qualified enquiry capture. No Plan B API or inventory is assumed.
- Commercial event attribution; only partner-confirmed amounts may be marked as verified revenue.
- Traveller preference profile and consent-led WhatsApp connection flow.
- Static SEO landing pages, dynamic property metadata via Cloudflare Pages Functions, JSON-LD, canonical URLs, Open Graph tags, robots and sitemap.
- Cloudflare Pages headers and SPA route fallback.

## Technology

This V40 frontend is a dependency-light browser application using native JavaScript, HTML and CSS. It uses the existing Supabase REST/Auth/Storage APIs directly, so there is no React/Vite dependency install step in this generated release candidate. Node.js is used for the build and preview scripts.

## Local development

Use Node.js 20 or 22.

```bash
npm run check
npm run dev
```

Open `http://localhost:5173`.

To generate and inspect the production output:

```bash
npm run build
npm run preview
```

Open `http://localhost:4173`.

The build output is `dist/`. The Cloudflare Pages `functions/` directory sits at the repository root and is deployed alongside `dist/` by Cloudflare Pages.

## Runtime configuration

Copy `.env.example` to your local environment or configure the same public variables in Cloudflare Pages build settings. Only browser-safe values belong in `VITE_*` variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (recommended modern key; `VITE_SUPABASE_ANON_KEY` remains supported for legacy projects)
- `VITE_PLANB_HOMES_URL`
- `VITE_AIRHELP_URL`
- `VITE_BOOKING_AFFILIATE_URL`
- `VITE_CARPOOLING_URL`, `VITE_CARGO_URL`, `VITE_ANDROID_APP_URL`, `VITE_IOS_APP_URL` (optional; only set after real destinations are available)
- `VITE_ADSENSE_CLIENT`, `VITE_ADSENSE_HOMES_SLOT`, `VITE_ADSENSE_TRAVEL_SLOT`
- `VITE_GOOGLE_SITE_VERIFICATION`
- `VITE_GA4_ID` (optional GA4 measurement ID; the app only loads analytics after the visitor explicitly opts in)

`VITE_ADSENSE_CMP_READY` must remain `false` until the correct certified consent-management flow has been installed and verified for the markets being served. The optional GA4 choice banner is separate from an advertising CMP; accepting analytics does not grant ad-personalisation consent or enable AdSense. Never place a Supabase service-role key, FlightAware key, Twilio token, AI-provider key or payment secret in `VITE_*`, `public/config.js`, or any browser file.

## Existing backend dependencies

This project intentionally reuses the existing Songa Supabase project. It does not create a new project, replace authentication, or reset tables.

- `flight-search` is included as a source reference matching the inspected V38 `songa-v38-cloudflare` branch.
- `whatsapp-link` is included as the inspected V38 source, with a correction that creates the pending connection record before the Twilio Verify path proceeds.
- `songa-ai-assistant` is called by the app but is **not re-created from the historical Songa 2.0 ZIP**. Keep the currently deployed V38 function unless it is separately audited and intentionally updated.
- Background flight monitoring and actual notification dispatch require the existing scheduled worker/webhook setup. Saving a watch record alone does not prove continuous polling or alert delivery.

See `SUPABASE_RELEASE.md` before applying SQL or deploying any Edge Function.

## Marketplace rules

- Hosts can list free at launch.
- New host listings are placed in `pending_review` by the database trigger and cannot publish themselves or feature their own listing.
- Admin rights are controlled through `songa_homes_admins` and the `songa_is_homes_admin()` database function, not browser flags.
- Public listing queries omit private `contact_email`.
- A contact/enquiry or affiliate click is not a confirmed booking.
- Plan B inventory must come from approved feeds, authorised links or an agreed API; this build does not scrape Plan B.
- Kwako property records are not imported automatically. Use the migration/import instructions once the original Kwako export/database is available.

## Commercial integrity

`songa_revenue_events` is an attribution ledger. Public visitors can record uncredited events only; Songa administrators must verify a partner statement, booking report or ad-network payout before entering a credited amount. Do not describe clicks or unverified estimates as revenue.

## Release status

This is a buildable V40 application release candidate, not a claim that the production site, Supabase schema, FlightAware plan, WhatsApp sender, Plan B campaign, AdSense account or affiliate relationships have been deployed and verified. The exact setup and remaining owner actions are listed in `DEPLOY_CLOUDFLARE_PAGES.md` and `SUPABASE_RELEASE.md`.
