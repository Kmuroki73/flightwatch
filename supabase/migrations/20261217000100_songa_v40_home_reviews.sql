-- SongaHomes visitor reviews. Reviews are private/pending until a Songa moderator publishes them.
create table if not exists public.songa_home_reviews (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.songa_homes(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title text not null check (char_length(trim(title)) between 4 and 120),
  review_body text not null check (char_length(trim(review_body)) between 10 and 3000),
  status text not null default 'pending' check (status in ('pending','published','rejected')),
  moderation_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reviewed_at timestamptz,
  unique (home_id,user_id)
);

create index if not exists songa_home_reviews_public_idx
  on public.songa_home_reviews(home_id,status,created_at desc);

alter table public.songa_home_reviews enable row level security;

drop policy if exists songa_home_reviews_public_read on public.songa_home_reviews;
create policy songa_home_reviews_public_read
  on public.songa_home_reviews for select to anon,authenticated
  using (
    status='published'
    and exists(select 1 from public.songa_homes h
      where h.id=home_id and h.status='published' and h.available=true)
  );

drop policy if exists songa_home_reviews_read_own on public.songa_home_reviews;
create policy songa_home_reviews_read_own
  on public.songa_home_reviews for select to authenticated
  using (auth.uid()=user_id);

drop policy if exists songa_home_reviews_admin_read on public.songa_home_reviews;
create policy songa_home_reviews_admin_read
  on public.songa_home_reviews for select to authenticated
  using (public.songa_is_homes_admin());

drop policy if exists songa_home_reviews_insert_own on public.songa_home_reviews;
create policy songa_home_reviews_insert_own
  on public.songa_home_reviews for insert to authenticated
  with check (
    auth.uid()=user_id
    and status='pending'
    and exists(select 1 from public.songa_homes h
      where h.id=home_id and h.status='published' and h.available=true)
  );

drop policy if exists songa_home_reviews_update_own on public.songa_home_reviews;
create policy songa_home_reviews_update_own
  on public.songa_home_reviews for update to authenticated
  using (auth.uid()=user_id)
  with check (auth.uid()=user_id);

drop policy if exists songa_home_reviews_admin_update on public.songa_home_reviews;
create policy songa_home_reviews_admin_update
  on public.songa_home_reviews for update to authenticated
  using (public.songa_is_homes_admin())
  with check (public.songa_is_homes_admin());

create or replace function public.songa_home_reviews_enforce_moderation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at=now();
  if auth.uid() is not null and not public.songa_is_homes_admin() then
    if tg_op='INSERT' then
      new.user_id=auth.uid();
      new.status='pending';
      new.moderation_note=null;
      new.reviewed_at=null;
    else
      new.user_id=old.user_id;
      new.home_id=old.home_id;
      new.status='pending';
      new.moderation_note=null;
      new.reviewed_at=null;
    end if;
  end if;
  return new;
end;
$$;

revoke all on function public.songa_home_reviews_enforce_moderation() from public;
drop trigger if exists songa_home_reviews_moderation on public.songa_home_reviews;
create trigger songa_home_reviews_moderation
before insert or update on public.songa_home_reviews
for each row execute function public.songa_home_reviews_enforce_moderation();

grant select on public.songa_home_reviews to anon,authenticated;
grant insert (home_id,user_id,rating,title,review_body,status) on public.songa_home_reviews to authenticated;
grant update (rating,title,review_body,status,moderation_note,reviewed_at,updated_at) on public.songa_home_reviews to authenticated;
