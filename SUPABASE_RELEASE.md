# Songa 3.0 — Supabase release and integration guide

## Guardrails

- Keep the existing project; the earlier handover identifies project reference `qrvzpfdlyzmnzblaildz`.
- Do not run `supabase db reset`.
- Do not run a blind `supabase db push` against production.
- Do not run every historical migration in `docs/historical-migrations-reference/`.
- Do not deploy historical Songa 2.0 AI, WhatsApp alert or PayPal functions over the currently deployed V38 functions.
- Back up the database and review the target schema/migration history first.

## Current database contracts used by the app

### Flight Watch

The current V38 frontend uses:

- `public.flights`
- `public.flight_watches`

The relation is `flight_watches.flight_id → flights.id`. The app does not query the legacy `watched_flights` table. Existing production schema and RLS remain authoritative.

### Homes

The V38 branch includes `20261129000100_songa_v38_homes_marketplace.sql` for:

- `public.songa_homes`
- `public.songa_home_images`
- public `songa-homes` Storage bucket

Verify whether this migration has already been applied before running it. If it has not, review and apply it once.

### V40 marketplace extension

Then review and apply:

`supabase/migrations/20261130000100_songa_v40_marketplace_admin_revenue.sql`

This adds location, slug, rental-period, listing-source and partner fields; secure admin membership; moderation protections; enquiries; and attribution/verified-revenue records. It is additive; it does not drop or truncate application tables.

Important: new host listings are set to `pending_review` by a database trigger. Hosts cannot self-publish or mark their own listings as featured, change a listing's attribution source or attach a partner link. Songa administrators can approve and publish listings through the admin workspace.

### Traveller personalisation

Review and apply:

`supabase/migrations/20261111000200_songa_traveller_personalisation.sql`

This creates the RLS-protected `songa_traveller_profiles` table used for name, home airport, currency and travel-interest preferences.

### WhatsApp schema (optional)

Before enabling WhatsApp linking, inspect the current schema for:

- `public.whatsapp_connections`
- `public.whatsapp_message_log`

An optional historical schema migration is copied to:

`docs/optional-migrations/songa_whatsapp_storage.sql`

Use it only if the tables do not already exist and after reviewing it against the live schema. Do not run duplicate or incompatible historical WhatsApp migrations.

## Admin provisioning

After the V40 migration, create or select the Songa admin user in Supabase Authentication → Users. Copy that user's UUID and run the following in the SQL Editor, replacing the placeholder:

```sql
insert into public.songa_homes_admins (user_id, role)
values ('YOUR_AUTH_USER_UUID', 'super_admin')
on conflict (user_id) do update set role = excluded.role;
```

The app calls `songa_is_homes_admin()` to check this membership. Do not implement admin access through a user-editable profile field or browser-side flag.

## Edge Functions

### `flight-search`

The source under `supabase/functions/flight-search/index.ts` was compared against the inspected V38 branch. It calls FlightAware AeroAPI using the server-side `AEROAPI_API_KEY` or `AEROAPI_KEY` secret. Keep the key in Supabase Edge Function Secrets.

Do not redeploy automatically. Compare the function with the live deployed version and confirm the existing function configuration before any deployment. When configured, search uses the current function name `flight-search`.

### `songa-ai-assistant`

The browser calls the existing V38 `songa-ai-assistant` function. The old Songa 2.0 copy in the historical ZIP is not treated as the current production function and is not included as a deployable replacement. Keep the live V38 implementation unless separately audited.

Its provider secrets (Groq/Gemini) remain in Supabase Function Secrets, never in frontend variables.

### `whatsapp-link`

The source under `supabase/functions/whatsapp-link/index.ts` is based on the inspected V38 function and includes a correction: it creates the pending connection row before the Twilio Verify request, so the subsequent verification step has a row to validate.

The function needs the optional WhatsApp schema plus the relevant Twilio secrets in Supabase Function Secrets:

- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_FROM`
- `TWILIO_VERIFY_SERVICE_SID` (when using Twilio Verify)

Do not deploy until the target function, schema and sender configuration are reviewed. Verify the function end-to-end with an international phone number and a real delivery test.

### Background monitoring and alerts

A saved `flight_watches` row is not proof of continuous flight monitoring. Confirm the current scheduled worker, webhook subscription, polling cadence, alert preferences and delivery provider. The UI deliberately does not claim continuous alerts until that infrastructure is verified.

## Advertising and partner referrals

- AdSense is disabled until approval and a compliant consent-management platform are configured for the target markets.
- AdSense client/slot IDs are public display configuration; no secret should be placed in the frontend.
- Plan B link/inventory is not assumed. Only configure the authorised referral URL or contracted feed.
- AirHelp and other affiliate links should be configured only with approved active campaign destinations.
- Clicks/enquiries are attribution events, not earned revenue. Enter a credited amount only after partner reporting or payment confirmation.

## Kwako data migration

No Kwako records are fabricated or imported in this package. Export the existing Kwako property dataset and images, map each property to the V40 `songa_homes` fields, preserve original IDs/source references in an import log, resolve duplicates, and import through a reviewed script or admin workflow. Mark imported records with `listing_source='kwako_import'` and put them through the same moderation and verification process.
