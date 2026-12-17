-- Songa host workflow V52: complete Homes and social publishing integration.
-- Make the social feed compatible with text-only community updates.
alter table public.songa_social_posts
  alter column media_url drop not null;
alter table public.songa_social_posts
  drop constraint if exists songa_social_posts_media_type_check;
alter table public.songa_social_posts
  add constraint songa_social_posts_media_type_check
  check (media_type in ('image','video','text'));

-- Restore the property relationship now that the Homes marketplace table exists.
do $
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'songa_social_posts_property_id_fkey'
      and conrelid = 'public.songa_social_posts'::regclass
  ) then
    alter table public.songa_social_posts
      add constraint songa_social_posts_property_id_fkey
      foreign key (property_id) references public.songa_homes(id) on delete set null;
  end if;
end
$;
create index if not exists songa_social_posts_property_idx
  on public.songa_social_posts(property_id)
  where property_id is not null;

-- Apply after the V50 social migration and V40 Homes marketplace migration.
-- No existing listings or social posts are deleted.

create or replace function public.songa_publish_home_to_social_feed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_media_url text;
  v_media_type text;
begin
  if new.status <> 'published' then
    if tg_op = 'UPDATE' and old.status = 'published' then
      update public.songa_social_posts
      set status = 'removed', visibility = 'unlisted', updated_at = now()
      where property_id = new.id;
    end if;
    return new;
  end if;

  if tg_op = 'UPDATE' and old.status = 'published' then
    return new;
  end if;

  select i.public_url
    into v_media_url
  from public.songa_home_images i
  where i.home_id = new.id
  order by i.sort_order asc, i.created_at asc
  limit 1;

  -- Homes without approved media are not pushed into the social feed.
  if v_media_url is null then
    return new;
  end if;

  v_media_type := case
    when lower(v_media_url) ~ '\.(mp4|webm)(\?|$)' then 'video'
    else 'image'
  end;

  update public.songa_social_posts
  set title = left(new.title,120),
      caption = left(coalesce(new.description,''),800),
      media_type = v_media_type,
      media_url = v_media_url,
      post_type = 'stay',
      moment_type = 'trip-update',
      destination = nullif(trim(coalesce(new.neighborhood,'') || ' ' || coalesce(new.city,'') || ' ' || coalesce(new.country,'')),''),
      status = 'published',
      visibility = 'public',
      updated_at = now()
  where property_id = new.id;

  if not found then
    insert into public.songa_social_posts
      (owner_id,title,caption,post_type,moment_type,destination,media_type,media_url,property_id,visibility,status)
    values
      (new.owner_id,left(new.title,120),left(coalesce(new.description,''),800),'stay','trip-update',
       nullif(trim(coalesce(new.neighborhood,'') || ' ' || coalesce(new.city,'') || ' ' || coalesce(new.country,'')),''),
       v_media_type,v_media_url,new.id,'public','published');
  end if;

  return new;
end;
$$;

revoke all on function public.songa_publish_home_to_social_feed() from public;

drop trigger if exists songa_home_publish_to_social_feed on public.songa_homes;
create trigger songa_home_publish_to_social_feed
after insert or update of status on public.songa_homes
for each row
when (new.status = 'published')
execute function public.songa_publish_home_to_social_feed();
