-- RSVPs for both invitations (sangeet, reception) in one table.
-- Run this once in a NEW Supabase project: Dashboard -> SQL Editor -> New query -> paste -> Run.
create table if not exists public.rsvps (
  id          uuid primary key default gen_random_uuid(),
  event       text not null check (event in ('sangeet', 'reception')),
  name        text not null check (char_length(btrim(name)) between 1 and 80),
  attending   boolean not null default true,
  guest_count integer not null default 0 check (guest_count between 0 and 10),
  notes       text check (char_length(notes) <= 500),
  created_at  timestamptz not null default now()
);

create index if not exists rsvps_event_idx on public.rsvps (event, created_at);

-- Lock the table down: with RLS on and NO policies, the public anon/publishable
-- key can read/write nothing. Only the server (secret key) can insert.
alter table public.rsvps enable row level security;

-- Handy totals per event:
--   select event, count(*) filter (where attending) as yes_replies,
--          coalesce(sum(guest_count), 0) as heads from public.rsvps group by event;
