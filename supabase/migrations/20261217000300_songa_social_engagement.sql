-- Songa social engagement and moment metadata. Additive only.
-- Apply after 20261217000200_songa_v50_social_media.sql on the existing Songa project.

alter table public.songa_social_posts
  add column if not exists moment_type text not null default 'travel',
  add column if not exists destination text,
  add column if not exists repost_of_media_key text;

do $songa$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'songa_social_posts_moment_type_check'
      and conrelid = 'public.songa_social_posts'::regclass
  ) then
    alter table public.songa_social_posts
      add constraint songa_social_posts_moment_type_check
      check (moment_type in ('travel','flight-help','stay-request','trip-update','repost'));
  end if;
end $songa$;

create index if not exists songa_social_posts_repost_idx
  on public.songa_social_posts(repost_of_media_key)
  where repost_of_media_key is not null;

create table if not exists public.songa_social_likes (
  media_key text not null check (char_length(media_key) between 3 and 500),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (media_key, user_id)
);
create index if not exists songa_social_likes_media_idx
  on public.songa_social_likes(media_key);
alter table public.songa_social_likes enable row level security;
drop policy if exists songa_social_likes_read_counts on public.songa_social_likes;
drop policy if exists songa_social_likes_read_own on public.songa_social_likes;
create policy songa_social_likes_read_own on public.songa_social_likes
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists songa_social_likes_insert_own on public.songa_social_likes;
create policy songa_social_likes_insert_own on public.songa_social_likes
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists songa_social_likes_delete_own on public.songa_social_likes;
create policy songa_social_likes_delete_own on public.songa_social_likes
  for delete to authenticated using (auth.uid() = user_id);
revoke all on public.songa_social_likes from anon, authenticated;
grant select on public.songa_social_likes to authenticated;
grant insert (media_key, user_id) on public.songa_social_likes to authenticated;
grant delete on public.songa_social_likes to authenticated;

create table if not exists public.songa_social_comments (
  id uuid primary key default gen_random_uuid(),
  media_key text not null check (char_length(media_key) between 3 and 500),
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 80),
  body text not null check (char_length(body) between 1 and 800),
  status text not null default 'published' check (status in ('published','removed')),
  created_at timestamptz not null default now()
);
create index if not exists songa_social_comments_media_idx
  on public.songa_social_comments(media_key, created_at desc);
alter table public.songa_social_comments enable row level security;
drop policy if exists songa_social_comments_public_read on public.songa_social_comments;
create policy songa_social_comments_public_read on public.songa_social_comments
  for select to anon, authenticated using (status = 'published');
drop policy if exists songa_social_comments_insert_own on public.songa_social_comments;
create policy songa_social_comments_insert_own on public.songa_social_comments
  for insert to authenticated with check (auth.uid() = user_id and status = 'published');
grant select (id, media_key, author_name, body, created_at, status) on public.songa_social_comments to anon, authenticated;
grant insert (media_key, user_id, author_name, body, status) on public.songa_social_comments to authenticated;

create or replace view public.songa_social_comments_public
with (security_invoker = true)
as
select id, media_key, author_name, body, created_at
from public.songa_social_comments
where status = 'published';
grant select on public.songa_social_comments_public to anon, authenticated;

create table if not exists public.songa_social_reposts (
  media_key text not null check (char_length(media_key) between 3 and 500),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (media_key, user_id)
);
create index if not exists songa_social_reposts_media_idx
  on public.songa_social_reposts(media_key);
alter table public.songa_social_reposts enable row level security;
drop policy if exists songa_social_reposts_read_counts on public.songa_social_reposts;
create policy songa_social_reposts_read_counts on public.songa_social_reposts
  for select to anon, authenticated using (true);
drop policy if exists songa_social_reposts_insert_own on public.songa_social_reposts;
create policy songa_social_reposts_insert_own on public.songa_social_reposts
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists songa_social_reposts_delete_own on public.songa_social_reposts;
create policy songa_social_reposts_delete_own on public.songa_social_reposts
  for delete to authenticated using (auth.uid() = user_id);
grant select (media_key) on public.songa_social_reposts to anon, authenticated;
grant insert (media_key, user_id) on public.songa_social_reposts to authenticated;
grant delete on public.songa_social_reposts to authenticated;

-- This view intentionally returns only aggregate counts and runs with the
-- view owner's table privileges so public visitors can see global totals.
-- The underlying likes/reposts tables do not expose user ids to anon clients.
create or replace view public.songa_social_engagement_counts
with (security_barrier = true)
as
with all_keys as (
  select media_key from public.songa_social_likes
  union
  select media_key from public.songa_social_comments where status = 'published'
  union
  select media_key from public.songa_social_reposts
),
like_counts as (
  select media_key, count(*)::bigint as like_count
  from public.songa_social_likes group by media_key
),
comment_counts as (
  select media_key, count(*)::bigint as comment_count
  from public.songa_social_comments where status = 'published' group by media_key
),
repost_counts as (
  select media_key, count(*)::bigint as repost_count
  from public.songa_social_reposts group by media_key
)
select k.media_key,
       coalesce(l.like_count, 0)::bigint as like_count,
       coalesce(c.comment_count, 0)::bigint as comment_count,
       coalesce(r.repost_count, 0)::bigint as repost_count
from all_keys k
left join like_counts l using (media_key)
left join comment_counts c using (media_key)
left join repost_counts r using (media_key);
grant select on public.songa_social_engagement_counts to anon, authenticated;

-- This migration deliberately exposes counts and published comment text only;
-- user_id is not granted to the public Data API.
