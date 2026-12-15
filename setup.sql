-- Guinness Crawl database setup
-- Paste all of this into Supabase → SQL Editor → New query → Run.

create table if not exists drinkers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  fact text,
  photo text,                 -- small JPEG as a data URL (resized on the phone first)
  lat double precision,
  lng double precision,
  pub_id text,                -- nearest pub when they last tapped "I'm here"
  seen_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists scores (
  id uuid primary key default gen_random_uuid(),
  drinker_id uuid references drinkers(id) on delete cascade,
  pub_id text not null,
  texture numeric(3,1) check (texture between 0 and 10),
  taste numeric(3,1) check (taste between 0 and 10),
  atmosphere numeric(3,1) check (atmosphere between 0 and 10),
  price numeric(5,2),
  split_g boolean,
  baby_guinness boolean,
  created_at timestamptz default now(),
  unique (drinker_id, pub_id)   -- one score per person per pub (re-scoring updates it)
);

create table if not exists checkins (
  id uuid primary key default gen_random_uuid(),
  drinker_id uuid references drinkers(id) on delete cascade,
  kind text not null check (kind in ('pint', 'baby', 'level')),  -- a pint, a baby Guinness, or just a drunk-o-meter update
  pub_id text,
  level smallint check (level between 1 and 6),                  -- drunk-o-meter at that moment
  created_at timestamptz default now()
);
alter table checkins enable row level security;
drop policy if exists "open checkins" on checkins;
create policy "open checkins" on checkins for all to anon using (true) with check (true);
alter publication supabase_realtime add table checkins;

-- Anyone with the link can read and write (it's a pub crawl, not a bank)
alter table drinkers enable row level security;
alter table scores enable row level security;
drop policy if exists "open drinkers" on drinkers;
drop policy if exists "open scores" on scores;
create policy "open drinkers" on drinkers for all to anon using (true) with check (true);
create policy "open scores" on scores for all to anon using (true) with check (true);

-- Live updates on everyone's phones
alter publication supabase_realtime add table drinkers;
alter publication supabase_realtime add table scores;

-- Handy view for you in the Supabase table editor: averages per pub (equal weights)
create or replace view pub_leaderboard as
select pub_id,
       count(*)                          as scores,
       round(avg(texture), 2)            as texture,
       round(avg(taste), 2)              as taste,
       round(avg(atmosphere), 2)         as atmosphere,
       round((avg(texture) + avg(taste) + avg(atmosphere)) / 3, 2) as overall,
       round(avg(price), 2)              as avg_price,
       round(100.0 * avg(case when split_g then 1 else 0 end), 0) as split_g_pct,
       round(100.0 * avg(case when baby_guinness then 1 else 0 end), 0) as baby_guinness_pct
from scores
group by pub_id
order by overall desc;
