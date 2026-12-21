-- Staybnb reverse marketplace foundation.
-- Additive only: preserves existing SongaHomes, social and flight tables.

create table if not exists public.songa_stay_requests (
  id uuid primary key default gen_random_uuid(),
  requester_name text not null check (char_length(trim(requester_name)) between 2 and 120),
  requester_email text not null check (
    char_length(trim(requester_email)) between 5 and 254
    and position('@' in trim(requester_email)) > 1
    and position('.' in split_part(trim(requester_email),'@',2)) > 1
    and position(' ' in trim(requester_email)) = 0
  ),
  requester_phone text,
  destination text not null check (char_length(trim(destination)) between 2 and 120),
  destination_country text,
  check_in date,
  check_out date,
  dates_flexible boolean not null default false,
  adults smallint not null default 1 check (adults between 1 and 30),
  children smallint not null default 0 check (children between 0 and 30),
  rooms smallint not null default 1 check (rooms between 1 and 20),
  budget_amount numeric(12,2) check (budget_amount is null or budget_amount >= 0),
  budget_currency text not null default 'KES' check (budget_currency ~ '^[A-Z]{3}$'),
  budget_basis text not null default 'nightly' check (budget_basis in ('nightly','total','flexible')),
  accommodation_types text[] not null default '{}',
  bedrooms smallint check (bedrooms is null or bedrooms between 0 and 30),
  amenities text[] not null default '{}',
  accessibility_needs text,
  must_have text,
  deal_breakers text,
  special_notes text,
  source text not null default 'staysbnb',
  session_id text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  ad_id text,
  creative_id text,
  landing_variant text,
  contact_consent boolean not null default false,
  contact_consent_at timestamptz,
  status text not null default 'new' check (status in ('new','triaged','matching','referred','closed','spam')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint songa_stay_requests_date_pair_check
    check (
      (check_in is null and check_out is null)
      or (check_in is not null and check_out is not null and check_out > check_in)
    )
);

create table if not exists public.songa_stay_host_leads (
  id uuid primary key default gen_random_uuid(),
  contact_name text not null check (char_length(trim(contact_name)) between 2 and 120),
  contact_email text not null check (
    char_length(trim(contact_email)) between 5 and 254
    and position('@' in trim(contact_email)) > 1
    and position('.' in split_part(trim(contact_email),'@',2)) > 1
    and position(' ' in trim(contact_email)) = 0
  ),
  contact_phone text not null check (char_length(trim(contact_phone)) between 7 and 32),
  business_name text,
  property_name text not null check (char_length(trim(property_name)) between 3 and 160),
  property_url text,
  city text not null check (char_length(trim(city)) between 2 and 120),
  country text not null default 'Kenya',
  property_type text not null default 'other' check (property_type in ('villa','apartment','holiday_home','hotel','safari_camp','lodge','guest_house','serviced_apartment','other')),
  property_count smallint not null default 1 check (property_count between 1 and 500),
  current_channels text[] not null default '{}',
  listing_description text,
  photos_ready boolean not null default false,
  source text not null default 'staysbnb',
  session_id text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_content text,
  utm_term text,
  ad_id text,
  creative_id text,
  contact_consent boolean not null default false,
  contact_consent_at timestamptz,
  status text not null default 'new' check (status in ('new','qualified','referred','onboarded','closed','spam')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.songa_stay_request_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.songa_stay_requests(id) on delete cascade,
  event_type text not null check (char_length(trim(event_type)) between 2 and 80),
  from_status text,
  to_status text,
  note text,
  actor_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.songa_stay_request_matches (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.songa_stay_requests(id) on delete cascade,
  property_id uuid not null references public.songa_homes(id) on delete cascade,
  match_score numeric(5,2) check (match_score is null or match_score between 0 and 100),
  match_reasons jsonb not null default '[]'::jsonb,
  status text not null default 'suggested' check (status in ('suggested','reviewed','offered','accepted','declined','removed')),
  admin_note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (request_id, property_id)
);

create table if not exists public.songa_affiliate_links (
  id uuid primary key default gen_random_uuid(),
  partner text not null default 'planb',
  network text not null check (network in ('tradetracker','awin','other')),
  network_campaign_id text,
  role text not null check (role in ('dreamer','host','both')),
  country_code text not null default 'ALL',
  affiliate_url text not null check (affiliate_url ~ '^https://'),
  eligible_countries text[] not null default '{}',
  allowed_traffic text[] not null default '{}',
  terms_url text,
  status text not null default 'pending_review' check (status in ('pending_review','approved','paused','rejected')),
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.songa_affiliate_clicks (
  id uuid primary key default gen_random_uuid(),
  partner text not null default 'planb',
  network text not null default 'tradetracker',
  role text not null check (role in ('dreamer','host')),
  session_id text,
  request_id uuid references public.songa_stay_requests(id) on delete set null,
  host_lead_id uuid references public.songa_stay_host_leads(id) on delete set null,
  source text,
  medium text,
  campaign text,
  content text,
  term text,
  ad_id text,
  creative_id text,
  landing_path text,
  destination_kind text not null default 'planb',
  created_at timestamptz not null default now()
);

create table if not exists public.songa_affiliate_transactions (
  id uuid primary key default gen_random_uuid(),
  network text not null check (network in ('tradetracker','awin','other')),
  partner text not null default 'planb',
  network_transaction_id text not null,
  role text check (role in ('dreamer','host')),
  campaign_id text,
  amount numeric(14,2),
  commission numeric(14,2),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  transaction_status text not null default 'pending' check (transaction_status in ('pending','approved','rejected','paid')),
  transaction_date timestamptz,
  validation_date timestamptz,
  paid_at timestamptz,
  imported_at timestamptz not null default now(),
  import_note text,
  unique(network, network_transaction_id)
);

create table if not exists public.songa_ad_campaigns (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('tiktok','x','meta','google','other')),
  name text not null check (char_length(trim(name)) between 2 and 160),
  role text not null check (role in ('dreamer','host','both')),
  country_code text not null,
  objective text not null default 'leads',
  landing_path text not null default '/staysbnb',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  daily_budget numeric(14,2) check (daily_budget is null or daily_budget >= 0),
  budget_currency text not null default 'USD' check (budget_currency ~ '^[A-Z]{3}$'),
  status text not null default 'draft' check (status in ('draft','testing','active','paused','completed')),
  eligibility_confirmed boolean not null default false,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.songa_ad_spend (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.songa_ad_campaigns(id) on delete set null,
  platform text not null check (platform in ('tiktok','x','meta','google','other')),
  spent_on date not null,
  amount numeric(14,2) not null check (amount >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  external_reference text,
  import_note text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists songa_stay_requests_created_idx on public.songa_stay_requests(created_at desc);
create index if not exists songa_stay_requests_status_destination_idx on public.songa_stay_requests(status, destination);
create index if not exists songa_stay_host_leads_created_idx on public.songa_stay_host_leads(created_at desc);
create index if not exists songa_stay_host_leads_status_idx on public.songa_stay_host_leads(status);
create index if not exists songa_stay_matches_request_idx on public.songa_stay_request_matches(request_id, status);
create index if not exists songa_affiliate_clicks_created_role_idx on public.songa_affiliate_clicks(created_at desc, role);
create index if not exists songa_affiliate_transactions_status_idx on public.songa_affiliate_transactions(transaction_status, transaction_date desc);
create index if not exists songa_ad_campaigns_status_idx on public.songa_ad_campaigns(status, platform);

alter table public.songa_stay_requests enable row level security;
alter table public.songa_stay_host_leads enable row level security;
alter table public.songa_stay_request_events enable row level security;
alter table public.songa_stay_request_matches enable row level security;
alter table public.songa_affiliate_links enable row level security;
alter table public.songa_affiliate_clicks enable row level security;
alter table public.songa_affiliate_transactions enable row level security;
alter table public.songa_ad_campaigns enable row level security;
alter table public.songa_ad_spend enable row level security;

grant insert on public.songa_stay_requests to anon, authenticated;
grant select, update on public.songa_stay_requests to authenticated;
grant insert on public.songa_stay_host_leads to anon, authenticated;
grant select, update on public.songa_stay_host_leads to authenticated;
grant select, insert on public.songa_stay_request_events to authenticated;
grant select, insert, update on public.songa_stay_request_matches to authenticated;
grant select, insert, update, delete on public.songa_affiliate_links to authenticated;
grant insert on public.songa_affiliate_clicks to anon, authenticated;
grant select on public.songa_affiliate_clicks to authenticated;
grant select, insert, update on public.songa_affiliate_transactions to authenticated;
grant select, insert, update, delete on public.songa_ad_campaigns to authenticated;
grant select, insert, update, delete on public.songa_ad_spend to authenticated;

create policy "Stay requests are submitted with contact consent"
on public.songa_stay_requests for insert to anon, authenticated
with check (
  status = 'new' and contact_consent = true and contact_consent_at is not null
  and (created_by is null or created_by = (select auth.uid()))
  and char_length(trim(requester_email)) between 5 and 254
  and position('@' in trim(requester_email)) > 1
  and position('.' in split_part(trim(requester_email),'@',2)) > 1
  and position(' ' in trim(requester_email)) = 0
);

create policy "Stay admins can view requests"
on public.songa_stay_requests for select to authenticated
using (public.songa_is_homes_admin());

create policy "Stay admins can update requests"
on public.songa_stay_requests for update to authenticated
using (public.songa_is_homes_admin())
with check (public.songa_is_homes_admin());

create policy "Host leads are submitted with contact consent"
on public.songa_stay_host_leads for insert to anon, authenticated
with check (
  status = 'new' and contact_consent = true
  and (created_by is null or created_by = (select auth.uid()))
  and char_length(trim(contact_email)) between 5 and 254
  and position('@' in trim(contact_email)) > 1
  and position('.' in split_part(trim(contact_email),'@',2)) > 1
  and position(' ' in trim(contact_email)) = 0
);

create policy "Stay admins can view host leads"
on public.songa_stay_host_leads for select to authenticated
using (public.songa_is_homes_admin());

create policy "Stay admins can update host leads"
on public.songa_stay_host_leads for update to authenticated
using (public.songa_is_homes_admin())
with check (public.songa_is_homes_admin());

create policy "Stay admins manage request events"
on public.songa_stay_request_events for all to authenticated
using (public.songa_is_homes_admin())
with check (public.songa_is_homes_admin());

create policy "Stay admins manage request matches"
on public.songa_stay_request_matches for all to authenticated
using (public.songa_is_homes_admin())
with check (public.songa_is_homes_admin());

create policy "Stay admins manage affiliate links"
on public.songa_affiliate_links for all to authenticated
using (public.songa_is_homes_admin())
with check (public.songa_is_homes_admin());

create policy "Public can record a Plan B referral click"
on public.songa_affiliate_clicks for insert to anon, authenticated
with check (partner = 'planb' and network in ('tradetracker','awin','other') and role in ('dreamer','host') and destination_kind = 'planb');

create policy "Stay admins can view referral clicks"
on public.songa_affiliate_clicks for select to authenticated
using (public.songa_is_homes_admin());

create policy "Stay admins manage affiliate transactions"
on public.songa_affiliate_transactions for all to authenticated
using (public.songa_is_homes_admin())
with check (public.songa_is_homes_admin());

create policy "Stay admins manage ad campaigns"
on public.songa_ad_campaigns for all to authenticated
using (public.songa_is_homes_admin())
with check (public.songa_is_homes_admin());

create policy "Stay admins manage ad spend"
on public.songa_ad_spend for all to authenticated
using (public.songa_is_homes_admin())
with check (public.songa_is_homes_admin());
