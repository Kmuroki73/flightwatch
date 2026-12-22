alter table public.songa_social_posts
  add column if not exists author_display_name text
  check (author_display_name is null or char_length(trim(author_display_name)) between 2 and 40);
