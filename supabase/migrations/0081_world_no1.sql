-- Who has been world No. 1, and for how long (Records page). One row a spell; the open one is today's No. 1.
create table if not exists public.world_no1 (id bigint generated always as identity primary key, golfer_id uuid not null references public.golfers(id) on delete cascade, from_at timestamptz not null, to_at timestamptz);
create unique index if not exists world_no1_open on public.world_no1 ((true)) where to_at is null;
create index if not exists world_no1_golfer on public.world_no1 (golfer_id);
alter table public.world_no1 enable row level security;
revoke all on public.world_no1 from public, anon, authenticated;
grant select, insert, update, delete on public.world_no1 to service_role;

-- Everything so far, by the ranking's own rule (world_ranking), worked out again after every Premier Tour event and at every change of season from the saved
-- results. A season's golfers are those who played its Premier events. Older events have no time of finishing, so theirs is worked out from the schedule.
insert into public.world_no1 (golfer_id, from_at, to_at)
with cur as (select season s from public.world where id = 1),
ev as (select id, season, coalesce(final_at, starts_at + (coalesce(rounds, 4) * coalesce(round_min, 9)) * interval '1 minute') at from public.events where tour = 'p1' and not coalesce(test, false) and status = 'final'),
pt as (select at t, season s from ev union all select (date '2026-11-16' + 7 * (n - 2))::timestamp at time zone 'America/New_York', n from cur, generate_series(2, cur.s) n),
mem as (select distinct p.golfer_id, e.season from public.event_players p join ev e on e.id = p.event_id, cur where e.season < cur.s union select g.id, cur.s from public.golfers g, cur where not g.retired and g.tour = 'p1'),
sc as (select pt.t, p.golfer_id, sum(coalesce(p.pts, 0) * case pt.s - e.season when 0 then 1 when 1 then 1 when 2 then 0.5 else 0.25 end) pts
  from pt join ev e on e.at <= pt.t and e.season > pt.s - 4 join public.event_players p on p.event_id = e.id join mem m on m.golfer_id = p.golfer_id and m.season = pt.s group by 1, 2),
top as (select distinct on (t) t, golfer_id from sc order by t, pts desc, golfer_id),
chg as (select *, golfer_id is distinct from lag(golfer_id) over (order by t) c from top)
select golfer_id, t, lead(t) over (order by t) from chg where c and not exists (select 1 from public.world_no1);

-- the clock says who leads now; a change is dated to the event that made it, or to the start of the season
create or replace function public.set_no1(gid uuid) returns boolean language plpgsql security definer set search_path to '' as $$
declare o record; at timestamptz; ss timestamptz;
begin
  select * into o from public.world_no1 where to_at is null for update;
  if o.golfer_id = gid then return false; end if;
  select max(final_at) into at from public.events where tour = 'p1' and not coalesce(test, false) and status = 'final' and final_at > now() - interval '20 minutes';
  select season_start::timestamp at time zone 'America/New_York' into ss from public.world where id = 1;
  at := coalesce(at, case when ss between now() - interval '2 hours' and now() then ss end, now());
  if o.from_at >= at then at := now(); end if;
  update public.world_no1 set to_at = at where id = o.id;
  insert into public.world_no1 (golfer_id, from_at) values (gid, at);
  return true;
end $$;
revoke all on function public.set_no1(uuid) from public, anon, authenticated;
grant execute on function public.set_no1(uuid) to service_role;
