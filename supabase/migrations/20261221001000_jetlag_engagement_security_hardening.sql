-- Security and performance hardening discovered during the SongaHomes / Jetlag audit.
-- Publish aggregate engagement counts only; never expose individual liker identities.

create table if not exists public.songa_social_engagement_totals (
  media_key text primary key,
  like_count bigint not null default 0 check (like_count >= 0),
  comment_count bigint not null default 0 check (comment_count >= 0),
  repost_count bigint not null default 0 check (repost_count >= 0),
  updated_at timestamptz not null default now()
);
alter table public.songa_social_engagement_totals enable row level security;
grant select on public.songa_social_engagement_totals to anon,authenticated;
drop policy if exists "Public can view aggregate social engagement" on public.songa_social_engagement_totals;
create policy "Public can view aggregate social engagement"
on public.songa_social_engagement_totals for select to anon,authenticated using (true);

with all_keys as (
  select media_key from public.songa_social_likes
  union select media_key from public.songa_social_comments where status='published'
  union select media_key from public.songa_social_reposts
), like_counts as (
  select media_key,count(*)::bigint n from public.songa_social_likes group by media_key
), comment_counts as (
  select media_key,count(*)::bigint n from public.songa_social_comments where status='published' group by media_key
), repost_counts as (
  select media_key,count(*)::bigint n from public.songa_social_reposts group by media_key
)
insert into public.songa_social_engagement_totals(media_key,like_count,comment_count,repost_count,updated_at)
select k.media_key,coalesce(l.n,0),coalesce(c.n,0),coalesce(r.n,0),now()
from all_keys k left join like_counts l using(media_key)
left join comment_counts c using(media_key) left join repost_counts r using(media_key)
on conflict(media_key) do update set like_count=excluded.like_count,comment_count=excluded.comment_count,repost_count=excluded.repost_count,updated_at=now();

create or replace function public.songa_sync_social_engagement_total()
returns trigger language plpgsql security definer set search_path=public,pg_temp
as $$
declare
  v_key text;
  v_column text;
  v_delta integer;
  v_old_published boolean := false;
  v_new_published boolean := false;
begin
  if tg_table_name='songa_social_likes' then v_column:='like_count';
  elsif tg_table_name='songa_social_comments' then v_column:='comment_count';
  elsif tg_table_name='songa_social_reposts' then v_column:='repost_count';
  else return coalesce(new,old);
  end if;

  if tg_op='INSERT' then
    v_key:=new.media_key;
    if tg_table_name='songa_social_comments' then v_new_published:=(new.status='published'); else v_new_published:=true; end if;
    v_delta:=case when v_new_published then 1 else 0 end;
  elsif tg_op='DELETE' then
    v_key:=old.media_key;
    if tg_table_name='songa_social_comments' then v_old_published:=(old.status='published'); else v_old_published:=true; end if;
    v_delta:=case when v_old_published then -1 else 0 end;
  else
    v_key:=new.media_key;
    v_old_published:=(old.status='published');
    v_new_published:=(new.status='published');
    v_delta:=case when v_new_published and not v_old_published then 1 when v_old_published and not v_new_published then -1 else 0 end;
  end if;

  if v_delta=1 then
    execute format(
      'insert into public.songa_social_engagement_totals(media_key,%I,updated_at) values ($1,1,now()) on conflict(media_key) do update set %I=public.songa_social_engagement_totals.%I+1,updated_at=now()',
      v_column,v_column,v_column
    ) using v_key;
  elsif v_delta=-1 then
    execute format(
      'update public.songa_social_engagement_totals set %I=greatest(%I-1,0),updated_at=now() where media_key=$1',
      v_column,v_column
    ) using v_key;
  end if;
  if tg_op='DELETE' then return old; else return new; end if;
end;
$$;
revoke all on function public.songa_sync_social_engagement_total() from public,anon,authenticated;

drop trigger if exists songa_social_likes_engagement_total on public.songa_social_likes;
create trigger songa_social_likes_engagement_total after insert or delete on public.songa_social_likes
for each row execute function public.songa_sync_social_engagement_total();
drop trigger if exists songa_social_comments_engagement_total on public.songa_social_comments;
create trigger songa_social_comments_engagement_total after insert or delete or update of status on public.songa_social_comments
for each row execute function public.songa_sync_social_engagement_total();
drop trigger if exists songa_social_reposts_engagement_total on public.songa_social_reposts;
create trigger songa_social_reposts_engagement_total after insert or delete on public.songa_social_reposts
for each row execute function public.songa_sync_social_engagement_total();

create or replace view public.songa_social_engagement_counts
with (security_barrier=true,security_invoker=true)
as
select media_key,like_count,comment_count,repost_count
from public.songa_social_engagement_totals
where like_count>0 or comment_count>0 or repost_count>0;

-- The admin predicate only needs to inspect the caller's own membership row.
-- As an invoker function it obeys the membership table's own-row RLS policy.
create or replace function public.songa_is_homes_admin()
returns boolean language sql stable security invoker
set search_path=public,pg_temp
as $$
  select exists(select 1 from public.songa_homes_admins a where a.user_id=(select auth.uid()));
$$;
revoke all on function public.songa_is_homes_admin() from public,anon;
grant execute on function public.songa_is_homes_admin() to authenticated;

-- These are trigger-only functions; do not expose them as callable PostgREST RPCs.
revoke all on function public.handle_new_user() from public,anon,authenticated;
revoke all on function public.songa_homes_enforce_moderation() from public,anon,authenticated;
revoke all on function public.songa_touch_home_conversation() from public,anon,authenticated;

-- Pin search_path for timestamp triggers so objects cannot be shadowed.
alter function public.songa_home_enquiries_set_updated_at() set search_path=public,pg_temp;
alter function public.songa_homes_set_updated_at() set search_path=public,pg_temp;
