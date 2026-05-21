-- ============================================================
-- FC26.GG — Supabase Database Schema
-- Run this entire file in: Supabase → SQL Editor → New Query
-- ============================================================

-- PLAYERS table
create table if not exists players (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz default now(),
  name        text not null,
  club        text not null,
  platform    text default 'PS5',
  tag         text default ''
);

-- FIXTURES table
create table if not exists fixtures (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz default now(),
  home_player_id  uuid references players(id) on delete set null,
  away_player_id  uuid references players(id) on delete set null,
  match_date      date,
  round           text default 'Matchday',
  competition     text default 'League Season',
  played          boolean default false,
  home_goals      integer default 0,
  away_goals      integer default 0
);

-- Enable Row Level Security (open read, open write — suitable for a private league)
alter table players enable row level security;
alter table fixtures enable row level security;

-- Allow anyone with the anon key to read and write
-- (For a public site. Restrict later with auth if needed.)
create policy "Public read players"  on players for select using (true);
create policy "Public write players" on players for insert with check (true);
create policy "Public update players" on players for update using (true);
create policy "Public delete players" on players for delete using (true);

create policy "Public read fixtures"   on fixtures for select using (true);
create policy "Public write fixtures"  on fixtures for insert with check (true);
create policy "Public update fixtures" on fixtures for update using (true);
create policy "Public delete fixtures" on fixtures for delete using (true);

-- Enable realtime for live standings updates
alter publication supabase_realtime add table players;
alter publication supabase_realtime add table fixtures;
