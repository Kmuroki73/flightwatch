-- Songa V38 Homes marketplace
-- Apply this migration to the existing Supabase project after reviewing the target schema.
create table if not exists public.songa_homes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 4 and 120),
  description text not null check (char_length(description) between 20 and 5000),
  city text not null,
  country text not null,
  address text not null default '',
  property_type text not null default 'Apartment',
  currency text not null default 'KES',
  nightly_rate numeric(12,2) not null check (nightly_rate > 0),
  bedrooms integer not null default 1 check (bedrooms >= 0),
  bathrooms integer not null default 1 check (bathrooms >= 0),
  max_guests integer not null default 2 check (max_guests between 1 and 50),
  amenities text[] not null default '{}',
  host_type text not null check (host_type in ('individual','professional')),
  host_display_name text not null,
  contact_email text not null,
  available boolean not null default true,
  status text not null default 'draft' check (status in ('draft','published','paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists songa_homes_public_search_idx on public.songa_homes(status, available, country, city);
create index if not exists songa_homes_owner_idx on public.songa_homes(owner_id, created_at desc);
alter table public.songa_homes enable row level security;
drop policy if exists "Public can view published available Songa homes" on public.songa_homes;
create policy "Public can view published available Songa homes" on public.songa_homes for select using (status = 'published' and available = true);
drop policy if exists "Hosts can view their own Songa homes" on public.songa_homes;
create policy "Hosts can view their own Songa homes" on public.songa_homes for select to authenticated using (auth.uid() = owner_id);
drop policy if exists "Hosts can create their own Songa homes" on public.songa_homes;
create policy "Hosts can create their own Songa homes" on public.songa_homes for insert to authenticated with check (auth.uid() = owner_id);
drop policy if exists "Hosts can update their own Songa homes" on public.songa_homes;
create policy "Hosts can update their own Songa homes" on public.songa_homes for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "Hosts can delete their own Songa homes" on public.songa_homes;
create policy "Hosts can delete their own Songa homes" on public.songa_homes for delete to authenticated using (auth.uid() = owner_id);

create table if not exists public.songa_home_images (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.songa_homes(id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists songa_home_images_home_idx on public.songa_home_images(home_id, sort_order);
alter table public.songa_home_images enable row level security;
drop policy if exists "Public can view images for published homes" on public.songa_home_images;
create policy "Public can view images for published homes" on public.songa_home_images for select using (
  exists(select 1 from public.songa_homes h where h.id = home_id and h.status = 'published' and h.available = true)
);
drop policy if exists "Hosts can manage images for their own homes" on public.songa_home_images;
create policy "Hosts can manage images for their own homes" on public.songa_home_images for all to authenticated
using (exists(select 1 from public.songa_homes h where h.id = home_id and h.owner_id = auth.uid()))
with check (exists(select 1 from public.songa_homes h where h.id = home_id and h.owner_id = auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('songa-homes','songa-homes',true,8388608,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 8388608, allowed_mime_types = array['image/jpeg','image/png','image/webp'];
drop policy if exists "Hosts upload Songa home images to own folder" on storage.objects;
create policy "Hosts upload Songa home images to own folder" on storage.objects for insert to authenticated
with check (bucket_id = 'songa-homes' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Hosts update Songa home images in own folder" on storage.objects;
create policy "Hosts update Songa home images in own folder" on storage.objects for update to authenticated
using (bucket_id = 'songa-homes' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'songa-homes' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Hosts delete Songa home images in own folder" on storage.objects;
create policy "Hosts delete Songa home images in own folder" on storage.objects for delete to authenticated
using (bucket_id = 'songa-homes' and (storage.foldername(name))[1] = auth.uid()::text);

create or replace function public.songa_homes_set_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists songa_homes_updated_at on public.songa_homes;
create trigger songa_homes_updated_at before update on public.songa_homes for each row execute function public.songa_homes_set_updated_at();
