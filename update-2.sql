-- Update 2: drink log + drunk-o-meter. Paste into Supabase SQL Editor and Run.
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
