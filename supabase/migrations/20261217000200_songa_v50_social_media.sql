-- Songa 5.0 social media and host video support. Additive only.
-- Existing SongaHomes image rows remain compatible; videos are stored as media URLs in the same ordered media relation.
update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','video/mp4','video/webm']
where id = 'songa-homes';

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('songa-social-media','songa-social-media',true,52428800,
        array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict (id) do update
set public = true,
    file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','video/mp4','video/webm'];

create table if not exists public.songa_social_posts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 120),
  caption text not null default '' check (char_length(caption) <= 800),
  post_type text not null default 'travel' check (post_type in ('travel','stay')),
  media_type text not null check (media_type in ('image','video')),
  media_url text not null,
  property_id uuid references public.songa_homes(id) on delete set null,
  visibility text not null default 'public' check (visibility in ('public','unlisted')),
  status text not null default 'published' check (status in ('draft','published','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists songa_social_posts_feed_idx
  on public.songa_social_posts(status,visibility,created_at desc);
create index if not exists songa_social_posts_owner_idx
  on public.songa_social_posts(owner_id,created_at desc);
grant select on public.songa_social_posts to anon,authenticated;
grant insert,update,delete on public.songa_social_posts to authenticated;

alter table public.songa_social_posts enable row level security;
drop policy if exists songa_social_posts_public_read on public.songa_social_posts;
create policy songa_social_posts_public_read on public.songa_social_posts
  for select to anon,authenticated
  using (status='published' and visibility='public');
drop policy if exists songa_social_posts_owner_read on public.songa_social_posts;
create policy songa_social_posts_owner_read on public.songa_social_posts
  for select to authenticated using (auth.uid()=owner_id);
drop policy if exists songa_social_posts_owner_insert on public.songa_social_posts;
create policy songa_social_posts_owner_insert on public.songa_social_posts
  for insert to authenticated with check (auth.uid()=owner_id);
drop policy if exists songa_social_posts_owner_update on public.songa_social_posts;
create policy songa_social_posts_owner_update on public.songa_social_posts
  for update to authenticated using (auth.uid()=owner_id) with check (auth.uid()=owner_id);
drop policy if exists songa_social_posts_owner_delete on public.songa_social_posts;
create policy songa_social_posts_owner_delete on public.songa_social_posts
  for delete to authenticated using (auth.uid()=owner_id);

drop policy if exists songa_social_media_upload_own on storage.objects;
create policy songa_social_media_upload_own on storage.objects
  for insert to authenticated
  with check (bucket_id='songa-social-media' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists songa_social_media_update_own on storage.objects;
create policy songa_social_media_update_own on storage.objects
  for update to authenticated
  using (bucket_id='songa-social-media' and (storage.foldername(name))[1]=auth.uid()::text)
  with check (bucket_id='songa-social-media' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists songa_social_media_delete_own on storage.objects;
create policy songa_social_media_delete_own on storage.objects
  for delete to authenticated
  using (bucket_id='songa-social-media' and (storage.foldername(name))[1]=auth.uid()::text);
