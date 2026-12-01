-- Run this once in your Supabase project: SQL Editor → New query → paste → Run.
-- It creates the table that stores saved splits and makes sure each user
-- can only see, add and delete their own splits.

create table if not exists public.splits (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text,
  tax_percent numeric not null default 0,
  tip_percent numeric not null default 0,
  total       numeric not null,
  people      jsonb not null,   -- ["Alex", "Sam"]
  items       jsonb not null,   -- [{ name, price, shared_by: ["Alex"] }]
  results     jsonb not null,   -- [{ name, food, tax, tip, total }]
  created_at  timestamptz not null default now()
);

create index if not exists splits_user_created_idx
  on public.splits (user_id, created_at desc);

alter table public.splits enable row level security;

drop policy if exists "Users can read their own splits" on public.splits;
create policy "Users can read their own splits"
  on public.splits for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can add their own splits" on public.splits;
create policy "Users can add their own splits"
  on public.splits for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own splits" on public.splits;
create policy "Users can delete their own splits"
  on public.splits for delete
  to authenticated
  using ((select auth.uid()) = user_id);
