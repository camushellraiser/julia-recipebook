-- Run in Supabase SQL Editor in your own free project.
-- Create Julia's user in Authentication > Users and disable public signup if desired.
create table if not exists public.julia_recipebook_v1 (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1 check (revision > 0),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 17000000),
  updated_at timestamptz not null default now()
);
alter table public.julia_recipebook_v1 enable row level security;
revoke all on public.julia_recipebook_v1 from anon;
grant select, insert, update on public.julia_recipebook_v1 to authenticated;
drop policy if exists "Read own cookbook" on public.julia_recipebook_v1;
drop policy if exists "Insert own cookbook" on public.julia_recipebook_v1;
drop policy if exists "Update own cookbook" on public.julia_recipebook_v1;
create policy "Read own cookbook" on public.julia_recipebook_v1 for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own cookbook" on public.julia_recipebook_v1 for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own cookbook" on public.julia_recipebook_v1 for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
