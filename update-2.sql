-- Update 2: drink log + drunk-o-meter. Paste ALL of this into Supabase SQL Editor and Run.
-- Safe to run more than once.
create table if not exists checkins (
  id uuid primary key default gen_random_uuid(),
  drinker_id uuid references drinkers(id) on delete cascade,
  kind text not null check (kind in ('pint', 'baby', 'level')),  -- a pint, a baby Guinness, or a drunk-o-meter update
  pub_id text,
  level smallint check (level between 1 and 6),                  -- drunk-o-meter at that moment
  created_at timestamptz default now()
);
alter table checkins enable row level security;
drop policy if exists "open checkins" on checkins;
create policy "open checkins" on checkins for all to anon using (true) with check (true);
grant all on checkins to anon;
do $$ begin
  alter publication supabase_realtime add table checkins;
exception when duplicate_object then null;
end $$;
