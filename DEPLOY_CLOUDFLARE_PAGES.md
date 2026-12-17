# Deploy Songa 3.0 to Cloudflare Pages

## 1. Use one source of truth

The release candidate is a complete source project. Do not upload an old `dist` folder over the GitHub source repository.

Recommended Git flow:

1. Create `songa-v40-rebuild` from `Kmuroki73/flightwatch:songa-v38-cloudflare`.
2. Import this V40 source into that branch only after comparing it with the selected V38 commit.
3. Keep `main` and the current production deployment unchanged.
4. Deploy a Cloudflare Preview deployment first.
5. Promote to production only after the flight, authentication, Homes and SEO checks pass.

This package was built locally; no GitHub push or Cloudflare deployment was performed as part of its creation.

## 2. Cloudflare Pages settings

Use the existing Songa Pages project if it is the intended production project. Verify the project name and custom domain rather than creating a similarly named duplicate.

- Framework preset: **None / No framework**
- Root directory: `/`
- Build command: `npm run build`
- Build output directory: `dist`
- Node compatibility: Node.js 22
- Functions directory: repository-root `functions/`

The project includes `wrangler.toml` and `dist/_routes.json`. Keep the `functions/` directory at repository root; do not move it inside `dist/`.

## 3. Build-time variables

Set these in Cloudflare Pages → Settings → Environment variables for Preview and Production as appropriate:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (recommended) or `VITE_SUPABASE_ANON_KEY` (legacy anon key)
- `VITE_FLIGHT_SEARCH_FUNCTION` (optional; defaults to `flight-search`)
- `VITE_SONGA_AI_FUNCTION` (optional; defaults to `songa-ai-assistant`)
- `VITE_WHATSAPP_LINK_FUNCTION` (optional; defaults to `whatsapp-link`)
- `VITE_PLANB_HOMES_URL` (only after the approved referral URL is confirmed)
- `VITE_AIRHELP_URL` (approved AirHelp affiliate destination)
- `VITE_BOOKING_AFFILIATE_URL` (only if the programme is approved)
- `VITE_CARPOOLING_URL` and `VITE_CARGO_URL` (optional; keep blank until these services have working destination URLs)
- `VITE_ANDROID_APP_URL` and `VITE_IOS_APP_URL` (optional; add only the official published Google Play / App Store listings)
- `VITE_ADSENSE_CLIENT`, `VITE_ADSENSE_HOMES_SLOT`, `VITE_ADSENSE_TRAVEL_SLOT` (only after AdSense approval)
- `VITE_ADSENSE_CMP_READY=false` until a compliant CMP is active and verified
- `VITE_GOOGLE_SITE_VERIFICATION` (optional Search Console token)
- `VITE_GA4_ID` (optional GA4 measurement ID; analytics loads only after an explicit visitor opt-in)

The optional GA4 consent banner controls analytics only. It is not a certified advertising CMP. Keep AdSense disabled (`VITE_ADSENSE_CMP_READY=false`) until an appropriate CMP for the EEA/UK and other target markets is installed and verified.

Only the Supabase publishable/anon key is browser-safe. If using the modern `sb_publishable_...` key, send it in the `apikey` header only; the app now handles this automatically. Never put `sb_secret_...` in a `VITE_*` variable. Do not add the Supabase service-role key, AeroAPI, Groq, Gemini, Twilio, PayPal or affiliate private credentials to build variables exposed to the browser.

## 4. Runtime variables for Cloudflare Pages Functions

Set these separately in Pages → Settings → Functions / Environment variables:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY` (or `SUPABASE_ANON_KEY` for legacy keys)

They are used only by the dynamic property SEO and sitemap functions to read publicly published and available listing fields through Supabase's anon role and RLS. Do not use a service-role key here.

## 5. Domain and route checks

After the Preview deployment, verify:

- `/`
- `/flights/search`
- `/homes`
- `/homes/kenya`
- `/homes/nairobi`
- `/homes/{published-property-slug}`
- `/host`
- `/admin/homes`
- `/admin/revenue`
- `/sitemap.xml`
- `/robots.txt`
- `/manifest.webmanifest`

Published individual homes receive server-rendered title, description, canonical URL, Open Graph tags, LodgingBusiness JSON-LD and an HTML summary from `functions/homes/[slug].js`. The function needs the runtime Supabase variables and a property with `status=published`, `available=true` and a non-empty unique slug.

`functions/sitemap.xml.js` adds published property slugs to the static route sitemap when the runtime Supabase variables are present.

## 6. Acceptance checks before production

- Confirm the latest Preview deployment's commit/branch is `songa-v40-rebuild`.
- Confirm the page title and canonical for `/`, `/homes`, `/homes/kenya` and one real published property.
- Confirm `/profile`, `/whatsapp`, `/account`, `/my-journeys`, `/calendar` and `/admin/*` have `noindex,follow` and are not included in the sitemap.
- Confirm an anonymous visitor can browse published listings but cannot retrieve host email addresses or draft records.
- Confirm an ordinary host can submit a free listing but cannot publish or feature it.
- Confirm an authorised admin can approve/publish and feature a listing.
- Confirm enquiries are visible only to the owner/admin.
- Confirm no real booking is represented as confirmed unless a provider confirms it.
- Confirm flight search shows provider source/freshness and a real `flight-search` response.
- Confirm Flight Watch loads and saves against `flight_watches` joined to `flights`.
- Confirm there are no browser console errors on desktop and mobile.
- If GA4 is configured, verify analytics does not load before explicit opt-in, and that rejecting optional analytics leaves essential app functionality intact.

Do not merge the release branch to production until these checks are complete.
