# Songa 4.0 — Architecture & first preview

## Release boundary

This release is based on `main` and lives on `songa-4.0-rebuild`. It is a preview branch, not a production deployment. No Cloudflare project settings, custom domain mappings, Supabase secrets, database tables or Edge Functions are changed by this commit.

## Product structure

Songa becomes a social travel and journey-intelligence experience with five discovery lanes:

- **For You** — a mixed travel discovery feed.
- **Air** — passenger window views, airport experiences, flight ambience and provider-backed flight information.
- **Homes** — creator-led accommodation inspiration alongside real published SongaHomes listings.
- **Dreams** — traveller briefs with an EUR-first budget field.
- **Live** — the current flight snapshot returned by the existing configured provider.

The desktop structure uses a discovery rail, central vertical feed and context rail. Mobile prioritises full-height posts, swipe/scroll snapping and a bottom navigation bar.

## Reused foundations

The new discovery shell deliberately keeps the existing Songa application layer:

- Supabase Authentication and browser-safe session handling.
- Existing `flight-search` Edge Function and AeroAPI integration.
- Existing Flight Watch and `flight_watches` / `flights` contracts.
- Existing Homes inventory, host publishing, moderation and enquiry flows.
- Existing account profile, AI assistant, analytics consent and partner routes.
- Existing Cloudflare Pages build and Functions structure.

Flight facts are shown only from the connected provider and carry a source/update label. Editorial aircraft films are not passed off as footage of an actual tracked aircraft. Creator home tours are inspiration content and are not passed off as Songa listings. Real Songa listings retain host-supplied price currency, media and availability notes.

## Interaction status in this preview

Like, save, follow, comment and travel-dream draft interactions work as a local browser prototype, stored in `localStorage`. These records are **not** synced to Supabase, shared with other users or visible to hosts yet. The UI states this where the interaction occurs.

The first Dreams composer saves a private device-local draft. It does not publish a public demand post. Public host matching requires a reviewed social schema, row-level security and host-facing moderation.

## Europe-first experience

- Main display typography: Inter and Space Grotesk, retaining Songa's midnight navy and orange identity.
- Language choices: English, German, French, Spanish, Italian, Dutch, Portuguese and Swahili. The existing Google Translate hand-off is still used; this is not yet professionally translated interface copy.
- New travel-dream budgets default to EUR. GBP, USD and KES remain available.
- Existing property prices remain in the currency supplied by the host. No guessed conversion or exchange-rate quote is shown.

## Video/media handling

The first feed uses official YouTube privacy-enhanced embeds. The player remains on YouTube's delivery infrastructure and attribution points to the original creator. It does not download or rehost creator videos.

A selected Mixkit aircraft-window clip is documented as commercial-use eligible under its item-specific Mixkit Stock Video Free License. Additional Pexels clips are recorded as sourcing candidates, not integrated MP4s. Pexels/Mixkit items must be checked at item level before downloading or distributing. A TikTok link is not permission to copy a creator's video file.

No video MP4s were downloaded or copied into this branch. Do not add large binaries to Git. Next media-storage decision: confirm whether the Songa Supabase Storage bucket or Cloudflare R2 is available, then implement an authenticated host upload path with file-size/type limits, moderation and a clearly defined media record.

## Required next engineering phase

1. Preview the branch on the existing Cloudflare Pages project without changing production.
2. Add an additive, reviewed social schema for likes, saves, follows, comments, watch events and traveller dreams with ownership/RLS rules.
3. Add host video-tour support and media storage, including thumbnail generation, transcoding strategy, upload limits and moderation.
4. Replace the Google Translate hand-off with a real message catalogue and reviewed German/French/Spanish/Italian/Dutch/Portuguese translations.
5. Add measured currency conversion only through a configured current FX source; do not mutate the source/listing currency.
6. Test the existing flight search, watchlist, AI, home enquiries and account flows end-to-end before any production promotion.
