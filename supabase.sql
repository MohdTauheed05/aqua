-- Run once in Supabase → SQL Editor
create table if not exists orders(
  id text primary key,
  created_at timestamptz default now(),
  status text default 'Pickup Requested',
  data jsonb not null
);
create table if not exists settings(key text primary key, value jsonb not null);
-- Lock tables from the public API; only the server (service key) can read/write.
alter table orders enable row level security;
alter table settings enable row level security;
