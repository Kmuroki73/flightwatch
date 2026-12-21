-- Ensure the social feed, property updates and private host chat are actually published to Supabase Realtime.
do $$
declare t text;
begin
  foreach t in array array[
    'songa_social_posts',
    'songa_social_comments',
    'songa_social_likes',
    'songa_social_reposts',
    'songa_homes',
    'songa_home_conversations',
    'songa_home_messages',
    'songa_live_announcements'
  ] loop
    if to_regclass('public.'||t) is not null
      and not exists (
        select 1 from pg_publication_tables
        where pubname='supabase_realtime' and schemaname='public' and tablename=t
      )
    then
      execute format('alter publication supabase_realtime add table public.%I',t);
    end if;
  end loop;
end $$;
