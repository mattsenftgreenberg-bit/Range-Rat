-- National champions by season: the school that won the team title and the golfer who won the individual one.
create table if not exists public.college_champs (
  season int primary key, team text, team_par int, golfer_id uuid, golfer text, country text, school text, par int);
alter table public.college_champs enable row level security;
revoke all on public.college_champs from anon, authenticated;
grant select on public.college_champs to authenticated;
grant all on public.college_champs to service_role;
drop policy if exists "read college champs" on public.college_champs;
create policy "read college champs" on public.college_champs for select to authenticated using (true);
-- team golf began in season 7; before that the college Finale crowned an individual champion only
insert into public.college_champs (season, golfer_id, golfer, country, school, par)
select e.season, g.id, g.name, g.country, g.college, p.ev_par
from public.events e join public.event_players p on p.event_id = e.id and p.won join public.golfers g on g.id = p.golfer_id
where e.tour = 'col0' and e.type = 'Finale' and e.status = 'final' and not e.test
on conflict (season) do nothing;
