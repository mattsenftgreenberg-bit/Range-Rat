-- Season recaps: worked out once each Monday morning by the clock, then read by each player.
create table if not exists public.recaps (
  manager_id uuid not null references public.managers(id) on delete cascade,
  season int not null,
  data jsonb not null,
  created_at timestamptz not null default now(),
  primary key (manager_id, season)
);
alter table public.recaps enable row level security;
create policy "recaps: read own" on public.recaps for select to authenticated using (manager_id = (select auth.uid()));
grant select on public.recaps to authenticated;

-- one manager's week, golfer by golfer: main tour events vs quick events (Quick-Fire, Double Up, Match Play)
create or replace function public.recap_events(mid uuid, t0 timestamptz, t1 timestamptz)
returns table(golfer_id uuid, main boolean, n int, made int, wins int, top10 int, best int, best_ev text, pay bigint, fees bigint, aces int, doubled int, won_evs text[])
language sql stable set search_path = '' as $$
  select x.golfer_id, (e.tour not like '%:%') as main, count(*)::int,
    count(*) filter (where not coalesce(p.cut, false))::int,
    count(*) filter (where p.won)::int,
    count(*) filter (where p.pos_n <= 10)::int,
    min(p.pos_n)::int,
    (array_agg(e.name order by p.pos_n nulls last, e.starts_at))[1],
    coalesce(sum(p.pay), 0)::bigint, coalesce(sum(x.fee), 0)::bigint,
    coalesce(sum((p.extra->>'aces')::int), 0)::int,
    count(*) filter (where (p.extra->>'doubled')::boolean)::int,
    array_remove(array_agg(case when p.won then e.name end order by e.starts_at), null)
  from public.entries x
  join public.events e on e.id = x.event_id and e.test = false and e.status = 'final' and e.starts_at >= t0 and e.starts_at < t1
  join public.event_players p on p.event_id = x.event_id and p.golfer_id = x.golfer_id
  where x.manager_id = mid and x.status = 'in'
  group by 1, 2;
$$;

-- one manager's money for the week, by golfer and kind
create or replace function public.recap_money(mid uuid, t0 timestamptz, t1 timestamptz)
returns table(golfer_id uuid, kind text, inn bigint, outt bigint)
language sql stable set search_path = '' as $$
  select golfer_id, kind, coalesce(sum(amount) filter (where amount > 0), 0)::bigint, coalesce(-sum(amount) filter (where amount < 0), 0)::bigint
  from public.ledger where manager_id = mid and at >= t0 and at < t1
  group by 1, 2;
$$;

revoke all on function public.recap_events(uuid, timestamptz, timestamptz) from public, anon, authenticated;
revoke all on function public.recap_money(uuid, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.recap_events(uuid, timestamptz, timestamptz) to service_role;
grant execute on function public.recap_money(uuid, timestamptz, timestamptz) to service_role;
