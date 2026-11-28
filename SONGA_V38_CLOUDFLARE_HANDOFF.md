# Songa V38 — Cloudflare + Homes Marketplace

## What this release adds
- A dedicated traveller Homes discovery screen connected to published Supabase listings.
- A dedicated Host Studio for individual and professional hosts.
- Property publishing with image upload, pricing, capacity, amenities and host contact details.
- Public listing discovery, saved stays, compare shortlist and host enquiry.
- Flight-context destination prefill and journey-match cues.
- Supabase RLS policies separating host-owned inventory from public published inventory.
- Cloudflare Pages SPA routing configuration and Wrangler Pages build configuration.

## Deploy sequence
1. Review and apply `supabase/migrations/20261129000100_songa_v38_homes_marketplace.sql` to the existing Supabase project.
2. Confirm the `songa-homes` Storage bucket and its owner-folder policies.
3. Configure Cloudflare Pages to connect to `Kmuroki73/flightwatch`, branch `songa-v38-cloudflare`, build command `npm run build`, output directory `dist`.
4. Add only browser-safe `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Cloudflare Pages environment variables. Provider, AI, payment and service-role secrets remain in Supabase Edge Function secrets.
5. Run `npm ci`, `npm run typecheck`, `npm run lint`, `npm run build` before production promotion.

## Important boundaries
- Listing availability and prices are host-supplied; Songa does not confirm a reservation.
- No reviews, ratings, host verification or booking confirmation are fabricated.
- The current Homes implementation supports published listings and host enquiries; payments, reservation calendars and booking confirmation are not represented as live.
- Flight data continues through the existing provider integration and is not replaced by accommodation data.
- This branch does not change the production Supabase project or deploy to Cloudflare automatically.
