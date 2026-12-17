-- Songa 5.1 community: allow text-only traveller updates.
-- Apply after 20261217000300_songa_social_engagement.sql.
-- Additive to existing posts; no existing media rows are deleted or rewritten.

begin;

alter table public.songa_social_posts
  alter column media_url drop not null;

alter table public.songa_social_posts
  drop constraint if exists songa_social_posts_media_type_check;

alter table public.songa_social_posts
  add constraint songa_social_posts_media_type_check
  check (media_type in ('image','video','text'));

alter table public.songa_social_posts
  drop constraint if exists songa_social_posts_caption_check;

alter table public.songa_social_posts
  add constraint songa_social_posts_caption_check
  check (char_length(caption) <= 2000);

commit;
