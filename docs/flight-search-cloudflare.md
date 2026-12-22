# Cloudflare flight search

The Songa web app sends flight and airport searches to `/api/flights/search` on Cloudflare Pages. The function returns the same flight result shape as the earlier Supabase search.

FlightAware Personal does not license commercial use. The route requires confirmed commercial access before it makes provider requests. The Cloudflare runtime expects the existing AeroAPI key under `AEROAPI_API_KEY` (or `AEROAPI_KEY`) and the business entitlement flag `AEROAPI_COMMERCIAL_USE_CONFIRMED` set to `true` after the appropriate license is in place.

The Songa AI flight-search implementation in the repository also targets the Cloudflare route. Its separately deployed Supabase function must be updated to pick up that change. Existing background alert and WhatsApp processing remain on Supabase and are not migrated by this change.

Provider results, timing and coverage depend on the provider. A successful local test uses fixture data and does not establish live provider access.
