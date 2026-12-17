-- Songa final polish: optional post location and JKIA airport partner stay.
alter table public.songa_social_posts add column if not exists location_label text;
create index if not exists songa_social_posts_location_idx
  on public.songa_social_posts(location_label)
  where location_label is not null;

-- Retire the generic Nairobi apartment with Wi-Fi placeholder from the public catalogue.
update public.songa_homes
set status='paused', available=false, updated_at=now()
where lower(trim(title)) in ('nairobi apartment with wifi','nairobi apartment with free wifi');

-- Replace the generic Nairobi apartment placeholder with a real airport-area hotel.
-- Crowne Plaza Nairobi Airport is listed within the JKIA complex. Confirm rates and
-- availability directly with the hotel; Songa does not represent live inventory here.
do $$
declare v_owner uuid;
begin
  select user_id into v_owner
  from public.songa_homes_admins
  where role in ('super_admin','homes_admin')
  order by case when role='super_admin' then 0 else 1 end, created_at
  limit 1;

  if v_owner is not null then
    insert into public.songa_homes (
      owner_id,title,description,city,country,address,property_type,currency,nightly_rate,
      bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,contact_email,
      contact_phone,available,status,slug,rental_period,county,neighborhood,listing_source,
      partner_listing_url,is_featured,price_note
    ) values (
      v_owner,'Crowne Plaza Nairobi Airport',
      'An airport hotel within the Jomo Kenyatta International Airport complex, suited to transit stays, early departures and late arrivals. Contact the hotel directly for current room rates, availability, airport transfers and facilities.',
      'Nairobi','Kenya','Jomo Kenyatta International Airport, First Freight Lane, Nairobi, Kenya',
      'Airport hotel','KES',null,0,0,2,
      array['Airport location','Airport transfer assistance','Hotel accommodation'],
      'professional','Crowne Plaza Nairobi Airport','', '+254 709 222999',
      true,'published','crowne-plaza-nairobi-airport','night','Nairobi','JKIA',
      'partner','https://www.ihg.com/crowneplaza/hotels/us/en/nairobi/nboap/hoteldetail',true,
      'Contact hotel for current rates'
    )
    on conflict (slug) where slug is not null do update set
      title=excluded.title,description=excluded.description,address=excluded.address,
      contact_phone=excluded.contact_phone,partner_listing_url=excluded.partner_listing_url,
      available=true,status='published',is_featured=true,price_note=excluded.price_note;
  end if;
end $$;

-- Jetlag: private activity inbox for the owner of a Songa community post.
create table if not exists public.songa_jetlag_activity (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users(id) on delete cascade,
  actor_id uuid not null references auth.users(id) on delete cascade,
  actor_name text not null default 'A traveller',
  media_key text not null,
  activity_type text not null check (activity_type in ('like','comment','repost')),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists songa_jetlag_recipient_feed_idx
  on public.songa_jetlag_activity(recipient_id,created_at desc);
alter table public.songa_jetlag_activity enable row level security;
drop policy if exists songa_jetlag_read_own on public.songa_jetlag_activity;
create policy songa_jetlag_read_own on public.songa_jetlag_activity
  for select to authenticated using (auth.uid()=recipient_id);
drop policy if exists songa_jetlag_mark_own_read on public.songa_jetlag_activity;
create policy songa_jetlag_mark_own_read on public.songa_jetlag_activity
  for update to authenticated using (auth.uid()=recipient_id)
  with check (auth.uid()=recipient_id);
grant select on public.songa_jetlag_activity to authenticated;
grant update (read_at) on public.songa_jetlag_activity to authenticated;
revoke all on public.songa_jetlag_activity from anon;

create or replace function public.songa_record_jetlag_activity(
  p_media_key text,
  p_activity_type text,
  p_actor_name text
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := auth.uid();
  v_owner uuid;
  v_post_id uuid;
begin
  if v_actor is null then
    raise exception 'Sign in required';
  end if;
  if p_activity_type not in ('like','comment','repost') then
    raise exception 'Unsupported activity';
  end if;
  if p_media_key not like 'post:%' then
    return;
  end if;
  begin
    v_post_id := substring(p_media_key from 6)::uuid;
  exception when others then
    return;
  end;
  select owner_id into v_owner
  from public.songa_social_posts
  where id=v_post_id and status='published';
  if v_owner is null or v_owner=v_actor then
    return;
  end if;
  insert into public.songa_jetlag_activity
    (recipient_id,actor_id,actor_name,media_key,activity_type)
  values
    (v_owner,v_actor,left(coalesce(nullif(trim(p_actor_name),''),'A traveller'),80),p_media_key,p_activity_type);
end;
$$;
revoke all on function public.songa_record_jetlag_activity(text,text,text) from public;
grant execute on function public.songa_record_jetlag_activity(text,text,text) to authenticated;



-- Shared public flight-alert stream. Only the server-side webhook may write;
-- visitors can read provider-sourced announcements in the Live ticker.
create table if not exists public.songa_live_announcements (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('flight')),
  title text not null,
  message text not null,
  flight_ident text,
  source text not null default 'FlightAware AeroAPI',
  source_timestamp timestamptz,
  unique_key text not null unique,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists songa_live_announcements_feed_idx
  on public.songa_live_announcements(created_at desc);
alter table public.songa_live_announcements enable row level security;
drop policy if exists songa_live_announcements_public_read on public.songa_live_announcements;
create policy songa_live_announcements_public_read
  on public.songa_live_announcements for select to anon, authenticated using (true);
grant select on public.songa_live_announcements to anon, authenticated;

-- Deduplicate FlightAware alert registration across users watching the same
-- flight/date/route. This table is writable only by trusted Edge Functions.
create table if not exists public.songa_aeroapi_alert_registrations (
  flight_key text primary key,
  alert_id text not null unique,
  flight_ident text not null,
  origin_code text not null,
  destination_code text not null,
  travel_date date not null,
  created_at timestamptz not null default now()
);
alter table public.songa_aeroapi_alert_registrations enable row level security;

-- Public Live stream: deliver new community moments and newly published stays
-- to connected Songa clients through Supabase Realtime.
do $$
begin
  if exists (select 1 from pg_publication where pubname='supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname='supabase_realtime' and schemaname='public' and tablename='songa_social_posts'
    ) then
      alter publication supabase_realtime add table public.songa_social_posts;
    end if;
    if not exists (
      select 1 from pg_publication_tables
      where pubname='supabase_realtime' and schemaname='public' and tablename='songa_homes'
    ) then
      alter publication supabase_realtime add table public.songa_homes;
    end if;
    if not exists (
      select 1 from pg_publication_tables
      where pubname='supabase_realtime' and schemaname='public' and tablename='songa_live_announcements'
    ) then
      alter publication supabase_realtime add table public.songa_live_announcements;
    end if;
  end if;
end $$;
