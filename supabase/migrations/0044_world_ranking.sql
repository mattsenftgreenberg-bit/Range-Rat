-- World Ranking: a rolling ranking of Premier Tour golfers across seasons.
-- Points are the season points each golfer earned in Premier Tour events over the last four seasons:
-- this season and last count in full, two seasons ago counts half and three seasons ago a quarter,
-- so points fade out and new stars overtake old ones. "prev" is each golfer's rank before the latest event.
create or replace function public.world_ranking() returns jsonb
language sql stable security definer set search_path = '' as $$
with cur as (select season s from public.world where id = 1),
ev as (
  select e.id, e.season, e.starts_at from public.events e, cur
   where e.tour = 'p1' and e.status = 'final' and e.season > cur.s - 4
), last_ev as (select id from ev order by starts_at desc limit 1),
pp as (
  select p.golfer_id, p.event_id, p.won,
         coalesce(p.pts, 0) * case cur.s - e.season when 0 then 1 when 1 then 1 when 2 then 0.5 else 0.25 end w
    from public.event_players p join ev e on e.id = p.event_id, cur
), act as (select id, name, country, stable, manager_id, tour, yr, color from public.golfers where not retired),
nw as (
  select pp.golfer_id, sum(w) pts, count(*) n, count(*) filter (where won) wins from pp join act on act.id = pp.golfer_id group by 1 having sum(w) > 0
), pv as (
  select pp.golfer_id, sum(w) pts from pp join act on act.id = pp.golfer_id where pp.event_id not in (select id from last_ev) group by 1 having sum(w) > 0
), r as (
  select nw.*, rank() over (order by nw.pts desc) rk, (select count(*) + 1 from pv x where x.pts > pv.pts) prev
    from nw left join pv on pv.golfer_id = nw.golfer_id
)
select jsonb_build_object('season', (select s from cur), 'at', now(), 'rows', coalesce((select jsonb_agg(jsonb_build_object(
  'id', a.id, 'n', a.name, 'c', a.country, 'st', a.stable, 'm', a.manager_id, 't', a.tour, 'yr', a.yr, 'col', a.color,
  'r', r.rk, 'p', case when pv.golfer_id is null then null else r.prev end, 'pts', round(r.pts::numeric, 1), 'ev', r.n, 'w', r.wins) order by r.rk)
  from r join act a on a.id = r.golfer_id left join pv on pv.golfer_id = r.golfer_id), '[]'::jsonb));
$$;
revoke all on function public.world_ranking() from public, anon;
grant execute on function public.world_ranking() to authenticated, service_role;
