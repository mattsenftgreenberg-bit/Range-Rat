-- The World Team Cup is decided over three seasons, one event each: every event's points are kept here, and cup_champs gets a
-- nation only after the third.
create table if not exists public.cup_legs (
  season int primary key, series int not null, leg int not null, event_id uuid, teams jsonb not null default '[]', at timestamptz not null default now());
alter table public.cup_legs enable row level security;
revoke all on public.cup_legs from anon, authenticated;
grant select on public.cup_legs to authenticated;
grant all on public.cup_legs to service_role;
drop policy if exists "read cup legs" on public.cup_legs;
create policy "read cup legs" on public.cup_legs for select to authenticated using (true);
alter table public.cup_champs add column if not exists series int;
