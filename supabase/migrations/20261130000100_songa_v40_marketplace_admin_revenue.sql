-- Songa V40 extensions: free-listing marketplace, partner attribution, enquiries and admin governance.
-- This migration is additive. It does not drop, rename or truncate existing Songa or Flight Watch data.

alter table public.songa_homes add column if not exists slug text;
alter table public.songa_homes add column if not exists rental_period text not null default 'night';
alter table public.songa_homes add column if not exists county text;
alter table public.songa_homes add column if not exists neighborhood text;
alter table public.songa_homes add column if not exists contact_phone text;
alter table public.songa_homes add column if not exists whatsapp_number text;
alter table public.songa_homes add column if not exists listing_source text not null default 'direct_host';
alter table public.songa_homes add column if not exists partner_listing_url text;
alter table public.songa_homes add column if not exists is_featured boolean not null default false;
alter table public.songa_homes add column if not exists latitude double precision;
alter table public.songa_homes add column if not exists longitude double precision;
alter table public.songa_homes add column if not exists review_note text;

update public.songa_homes
set slug = trim(both '-' from regexp_replace(lower(coalesce(title,'home') || '-' || coalesce(city,'stay') || '-' || left(id::text,8)), '[^a-z0-9]+', '-', 'g'))
where slug is null or btrim(slug) = '';
create unique index if not exists songa_homes_slug_uidx on public.songa_homes(slug) where slug is not null;
create index if not exists songa_homes_marketplace_idx on public.songa_homes(status, available, country, county, city, rental_period);
create index if not exists songa_homes_source_idx on public.songa_homes(listing_source, created_at desc);

alter table public.songa_homes drop constraint if exists songa_homes_rental_period_check;
alter table public.songa_homes add constraint songa_homes_rental_period_check check (rental_period in ('night','week','month'));
alter table public.songa_homes drop constraint if exists songa_homes_listing_source_check;
alter table public.songa_homes add constraint songa_homes_listing_source_check check (listing_source in ('direct_host','admin','planb','affiliate','kwako_import'));
alter table public.songa_homes drop constraint if exists songa_homes_latitude_check;
alter table public.songa_homes add constraint songa_homes_latitude_check check (latitude is null or latitude between -90 and 90);
alter table public.songa_homes drop constraint if exists songa_homes_longitude_check;
alter table public.songa_homes add constraint songa_homes_longitude_check check (longitude is null or longitude between -180 and 180);

-- Admin membership is provisioned manually by the project owner in the SQL Editor.
create table if not exists public.songa_homes_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'homes_admin' check (role in ('homes_admin','super_admin')),
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
alter table public.songa_homes_admins enable row level security;
drop policy if exists "Songa admins can view their own membership" on public.songa_homes_admins;
create policy "Songa admins can view their own membership" on public.songa_homes_admins
for select to authenticated using (user_id = auth.uid());

create or replace function public.songa_is_homes_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists(
    select 1 from public.songa_homes_admins a
    where a.user_id = auth.uid()
  );
$$;
revoke all on function public.songa_is_homes_admin() from public;
grant execute on function public.songa_is_homes_admin() to authenticated;

-- Admins can moderate and manage all marketplace rows. Existing host ownership policies remain in place.
drop policy if exists "Songa admins manage all homes" on public.songa_homes;
create policy "Songa admins manage all homes" on public.songa_homes
for all to authenticated
using (public.songa_is_homes_admin())
with check (public.songa_is_homes_admin());

drop policy if exists "Songa admins manage all home images" on public.songa_home_images;
create policy "Songa admins manage all home images" on public.songa_home_images
for all to authenticated
using (public.songa_is_homes_admin())
with check (public.songa_is_homes_admin());

-- Keep owner email private: public/client queries use explicit safe columns and never select contact_email.
revoke select on public.songa_homes from anon, authenticated;
grant select (
  id,owner_id,title,description,city,country,address,property_type,currency,nightly_rate,
  bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,available,
  status,created_at,updated_at,slug,rental_period,county,neighborhood,contact_phone,
  whatsapp_number,listing_source,partner_listing_url,is_featured,latitude,longitude
) on public.songa_homes to anon, authenticated;
grant insert (
  owner_id,title,description,city,country,address,property_type,currency,nightly_rate,
  bedrooms,bathrooms,max_guests,amenities,host_type,host_display_name,contact_email,
  available,status,slug,rental_period,county,neighborhood,contact_phone,whatsapp_number,
  listing_source,partner_listing_url,is_featured,latitude,longitude,review_note
) on public.songa_homes to authenticated;
grant update (
  title,description,city,country,address,property_type,currency,nightly_rate,bedrooms,
  bathrooms,max_guests,amenities,host_type,host_display_name,contact_email,available,
  status,slug,rental_period,county,neighborhood,contact_phone,whatsapp_number,
  listing_source,partner_listing_url,is_featured,latitude,longitude,review_note,updated_at
) on public.songa_homes to authenticated;
grant delete on public.songa_homes to authenticated;

revoke select on public.songa_home_images from anon, authenticated;
grant select (id,home_id,public_url,sort_order,created_at) on public.songa_home_images to anon, authenticated;
grant insert (home_id,storage_path,public_url,sort_order) on public.songa_home_images to authenticated;
grant update (storage_path,public_url,sort_order) on public.songa_home_images to authenticated;
grant delete on public.songa_home_images to authenticated;

-- Traveller enquiries: public visitors can send an enquiry for a published/available listing.
create table if not exists public.songa_home_enquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.songa_homes(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  sender_name text not null check (char_length(trim(sender_name)) between 2 and 120),
  sender_email text not null check (char_length(trim(sender_email)) between 5 and 254),
  sender_phone text,
  message text not null check (char_length(trim(message)) between 5 and 3000),
  enquiry_source text not null default 'songa-homes',
  status text not null default 'new' check (status in ('new','contacted','qualified','closed','spam')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists songa_home_enquiries_property_idx on public.songa_home_enquiries(property_id, created_at desc);
create index if not exists songa_home_enquiries_user_idx on public.songa_home_enquiries(user_id, created_at desc);
alter table public.songa_home_enquiries enable row level security;
drop policy if exists "Public can send enquiries for published homes" on public.songa_home_enquiries;
create policy "Public can send enquiries for published homes" on public.songa_home_enquiries
for insert to anon, authenticated
with check (
  (user_id is null or user_id = auth.uid())
  and exists (select 1 from public.songa_homes h where h.id = property_id and h.status = 'published' and h.available = true)
);
drop policy if exists "Hosts and admins can view property enquiries" on public.songa_home_enquiries;
create policy "Hosts and admins can view property enquiries" on public.songa_home_enquiries
for select to authenticated
using (
  public.songa_is_homes_admin()
  or exists(select 1 from public.songa_homes h where h.id = property_id and h.owner_id = auth.uid())
);
drop policy if exists "Hosts and admins can update property enquiries" on public.songa_home_enquiries;
create policy "Hosts and admins can update property enquiries" on public.songa_home_enquiries
for update to authenticated
using (
  public.songa_is_homes_admin()
  or exists(select 1 from public.songa_homes h where h.id = property_id and h.owner_id = auth.uid())
)
with check (
  public.songa_is_homes_admin()
  or exists(select 1 from public.songa_homes h where h.id = property_id and h.owner_id = auth.uid())
);
grant insert (property_id,user_id,sender_name,sender_email,sender_phone,message,enquiry_source) on public.songa_home_enquiries to anon, authenticated;
grant select (id,property_id,user_id,sender_name,sender_email,sender_phone,message,enquiry_source,status,created_at,updated_at) on public.songa_home_enquiries to authenticated;
grant update (status,updated_at) on public.songa_home_enquiries to authenticated;

create or replace function public.songa_home_enquiries_set_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists songa_home_enquiries_updated_at on public.songa_home_enquiries;
create trigger songa_home_enquiries_updated_at before update on public.songa_home_enquiries for each row execute function public.songa_home_enquiries_set_updated_at();

-- Revenue events are attribution records, not earnings. Public events cannot self-credit revenue.
create table if not exists public.songa_revenue_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  event_type text not null check (char_length(trim(event_type)) between 2 and 80),
  source text not null default 'songa',
  placement text,
  metadata jsonb not null default '{}'::jsonb,
  credited_amount numeric(14,2),
  credited_currency text,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  check (credited_amount is null or credited_amount >= 0),
  check (credited_currency is null or credited_currency ~ '^[A-Z]{3}$')
);
create index if not exists songa_revenue_events_type_idx on public.songa_revenue_events(event_type, created_at desc);
create index if not exists songa_revenue_events_source_idx on public.songa_revenue_events(source, created_at desc);
alter table public.songa_revenue_events enable row level security;
drop policy if exists "Visitors can record uncredited attribution events" on public.songa_revenue_events;
create policy "Visitors can record uncredited attribution events" on public.songa_revenue_events
for insert to anon, authenticated
with check (
  (user_id is null or user_id = auth.uid())
  and credited_amount is null
  and credited_currency is null
  and verified_at is null
);
drop policy if exists "Songa admins can read revenue events" on public.songa_revenue_events;
create policy "Songa admins can read revenue events" on public.songa_revenue_events
for select to authenticated using (public.songa_is_homes_admin());
drop policy if exists "Songa admins can verify revenue events" on public.songa_revenue_events;
create policy "Songa admins can verify revenue events" on public.songa_revenue_events
for update to authenticated using (public.songa_is_homes_admin()) with check (public.songa_is_homes_admin());
grant insert (user_id,event_type,source,placement,metadata) on public.songa_revenue_events to anon, authenticated;
grant select (id,user_id,event_type,source,placement,metadata,credited_amount,credited_currency,verified_at,created_at) on public.songa_revenue_events to authenticated;
grant update (credited_amount,credited_currency,verified_at) on public.songa_revenue_events to authenticated;

-- Helpful indexes for the admin/host dashboards.
create index if not exists songa_homes_featured_idx on public.songa_homes(is_featured desc, created_at desc) where status = 'published' and available = true;

-- Host submissions require Songa review. A non-admin can never publish or feature a listing,
-- change its attribution source, or attach an unapproved partner booking URL.
alter table public.songa_homes drop constraint if exists songa_homes_status_check;
alter table public.songa_homes add constraint songa_homes_status_check
  check (status in ('draft','pending_review','published','paused'));

create or replace function public.songa_homes_enforce_moderation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.songa_is_homes_admin() then
    if tg_op = 'INSERT' then
      new.status := 'pending_review';
      new.is_featured := false;
      new.listing_source := 'direct_host';
      new.partner_listing_url := null;
      new.review_note := null;
    else
      if new.status is distinct from old.status then
        if new.status in ('draft','pending_review') then
          new.status := 'pending_review';
        else
          new.status := old.status;
        end if;
      end if;
      new.is_featured := old.is_featured;
      new.listing_source := old.listing_source;
      new.partner_listing_url := old.partner_listing_url;
      new.review_note := old.review_note;
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.songa_homes_enforce_moderation() from public;
drop trigger if exists songa_homes_enforce_moderation on public.songa_homes;
create trigger songa_homes_enforce_moderation
before insert or update on public.songa_homes
for each row execute function public.songa_homes_enforce_moderation();
