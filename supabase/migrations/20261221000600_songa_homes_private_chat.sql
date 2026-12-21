-- First-party SongaHomes private messaging for published Songa-owned host listings.
-- Plan B conversations remain on Plan B; this chat is only for SongaHomes properties.
create table if not exists public.songa_home_conversations (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.songa_homes(id) on delete cascade,
  guest_user_id uuid not null references auth.users(id) on delete cascade,
  host_user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'open' check (status in ('open','closed','archived')),
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(property_id, guest_user_id),
  check (guest_user_id <> host_user_id)
);
create table if not exists public.songa_home_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.songa_home_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists songa_home_conversations_host_idx on public.songa_home_conversations(host_user_id,last_message_at desc);
create index if not exists songa_home_conversations_guest_idx on public.songa_home_conversations(guest_user_id,last_message_at desc);
create index if not exists songa_home_messages_conversation_idx on public.songa_home_messages(conversation_id,created_at asc);
alter table public.songa_home_conversations enable row level security;
alter table public.songa_home_messages enable row level security;
grant select,insert on public.songa_home_conversations to authenticated;
grant select,insert on public.songa_home_messages to authenticated;
create policy "SongaHomes participants can view their conversations"
on public.songa_home_conversations for select to authenticated
using (guest_user_id=(select auth.uid()) or host_user_id=(select auth.uid()) or public.songa_is_homes_admin());
create policy "Guests can start a conversation with a published SongaHomes host"
on public.songa_home_conversations for insert to authenticated
with check (
  guest_user_id=(select auth.uid())
  and guest_user_id<>host_user_id
  and status='open'
  and exists (
    select 1 from public.songa_homes h
    where h.id=property_id and h.owner_id=host_user_id
      and h.status='published' and h.available=true
  )
);
create policy "SongaHomes participants can read conversation messages"
on public.songa_home_messages for select to authenticated
using (
  exists (
    select 1 from public.songa_home_conversations c
    where c.id=conversation_id
      and (c.guest_user_id=(select auth.uid()) or c.host_user_id=(select auth.uid()) or public.songa_is_homes_admin())
  )
);
create policy "SongaHomes participants can send conversation messages"
on public.songa_home_messages for insert to authenticated
with check (
  sender_id=(select auth.uid())
  and exists (
    select 1 from public.songa_home_conversations c
    where c.id=conversation_id
      and (c.guest_user_id=(select auth.uid()) or c.host_user_id=(select auth.uid()) or public.songa_is_homes_admin())
      and c.status='open'
  )
);
create or replace function public.songa_touch_home_conversation()
returns trigger language plpgsql security definer set search_path=public
as $$
begin
  update public.songa_home_conversations
    set last_message_at=new.created_at,updated_at=now()
    where id=new.conversation_id;
  return new;
end;
$$;
drop trigger if exists songa_home_messages_touch_conversation on public.songa_home_messages;
create trigger songa_home_messages_touch_conversation
after insert on public.songa_home_messages
for each row execute function public.songa_touch_home_conversation();
