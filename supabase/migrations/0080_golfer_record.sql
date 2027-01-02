-- A computer golfer's page was only as fresh as the last time he was put up for sale: his record (results, career numbers, wins, seasons) is stored
-- on him only while he's managed. golfer_record works it out from the tour results themselves, for anyone, whenever it's asked.
-- Main tours only: no quick events, daily specials, matches, World Team Cups or test events.
create or replace function public.golfer_record(gid uuid) returns jsonb language sql stable security definer set search_path to '' as $$
with g as (
  select x.id, x.yr, coalesce(x.stats::jsonb, '{}'::jsonb) stats, coalesce(x.trophies::jsonb, '[]'::jsonb) trophies, coalesce(x.seasons::jsonb, '[]'::jsonb) seasons, x.retired, w.season from public.golfers x, public.world w where x.id = gid and w.id = 1
), ep as materialized (
  select p.scores::jsonb scores, p.ev_par, coalesce(p.cut, false) cut, p.pos, p.pos_n, coalesce(p.pay, 0) pay, coalesce(p.pts, 0) pts, coalesce(p.won, false) won, coalesce(p.extra::jsonb, '{}'::jsonb) extra, p.team,
         e.id eid, e.name, e.tour, e.type, e.season, e.ci, e.starts_at,
         case when p.team is not null then (select (t ->> 'pos')::int from jsonb_array_elements(case when jsonb_typeof(e.meta::jsonb -> 'teams') = 'array' then e.meta::jsonb -> 'teams' else '[]'::jsonb end) t where t ->> 'school' = p.team limit 1) end tpos
    from public.event_players p join public.events e on e.id = p.event_id
   where p.golfer_id = gid and e.status = 'final' and not coalesce(e.test, false) and position(':' in e.tour) = 0
), base as (select case when g.retired then coalesce((select max(season) from ep), g.season) else g.season end s from g
), rd as (
  select ep.eid, r.i, (select sum(q.value::int) from jsonb_array_elements_text(r.v) q) tot, (select sum(q.value::int) from jsonb_array_elements_text(r.v) q) - (array[72, 72, 70, 72, 54, 70, 72, 72, 72, 72, 72])[ep.ci + 1] tp
    from ep, jsonb_array_elements(coalesce(ep.scores, '[]'::jsonb)) with ordinality r(v, i) where jsonb_typeof(r.v) = 'array' and jsonb_array_length(r.v) = 18
), st as (
  select s.tour, s.season, s.pts, s.wins, s.earn, 1 + (select count(*) from public.standings q where q.tour = s.tour and q.season = s.season and q.pts > s.pts) rank
    from public.standings s where s.golfer_id = gid and position(':' in s.tour) = 0 and s.season < (select season from g)
)
select jsonb_build_object(
  'stats', g.stats || (select jsonb_build_object('ev', count(*), 'cuts', count(*) filter (where not cut), 'wins', count(*) filter (where won), 'top10', count(*) filter (where won or (not cut and pos_n <= 10)),
      'earn', coalesce(sum(pay + coalesce((extra ->> 'tpay')::numeric, 0)), 0)) from ep)
    || (select jsonb_build_object('rounds', count(*), 'par', coalesce(sum(tp), 0), 'low', min(tp)) from rd)
    || (select jsonb_build_object('holes', coalesce(sum((extra ->> 'holes')::int), 0), 'gir', coalesce(sum((extra ->> 'gir')::int), 0), 'fw', coalesce(sum((extra ->> 'fw')::int), 0), 'fwc', coalesce(sum((extra ->> 'fwc')::int), 0),
      'putts', coalesce(sum((extra ->> 'putts')::int), 0), 'ud', coalesce(sum((extra ->> 'ud')::int), 0), 'udc', coalesce(sum((extra ->> 'udc')::int), 0), 'aces', coalesce(sum((extra ->> 'aces')::int), 0)) from ep)
    || (select case when count(tpos) = 0 then '{}'::jsonb else jsonb_strip_nulls(jsonb_build_object('tev', count(tpos), 'tw', nullif(count(*) filter (where tpos = 1), 0),
      'nct', jsonb_agg(jsonb_build_object('s', season, 'c', team) order by season) filter (where tpos = 1 and type = 'Finale'))) end from ep),
  'hist', coalesce((select jsonb_agg(h order by at desc) from (select ep.starts_at at, jsonb_build_object('s', g.yr - (base.s - ep.season), 'gs', ep.season, 'n', ep.name, 't', ep.tour,
      'r', coalesce((select jsonb_agg(rd.tot order by rd.i) from rd where rd.eid = ep.eid), '[]'::jsonb), 'par', ep.ev_par, 'pos', case when ep.cut then 'MC' else ep.pos end, 'pts', ep.pts, 'pay', ep.pay, 'eid', ep.eid)
      || case when ep.tpos is null then '{}'::jsonb else jsonb_build_object('c', ep.team, 'tp', ep.tpos) end h from ep, base order by ep.starts_at desc limit 40) z), '[]'::jsonb),
  'trophies', coalesce((select jsonb_agg(t) from jsonb_array_elements(g.trophies) t where position(':' in coalesce(t ->> 't', '')) > 0 or t ? 'title'), '[]'::jsonb)
    || coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('s', season, 'n', name, 't', tour, 'maj', case when type = 'Major' then 1 end, 'fin', case when type = 'Finale' then 1 end)) order by starts_at) from ep where won), '[]'::jsonb),
  -- seasons he has on file stay as they are (they hold his rank on the day); the missing ones are added
  'seasons', coalesce((select jsonb_agg(z.x order by (z.x ->> 'gs')::int) from (
      select q x from jsonb_array_elements(g.seasons) q
      union all
      select jsonb_build_object('s', g.yr - (base.s - st.season), 'gs', st.season, 'tour', st.tour, 'rank', st.rank, 'pts', st.pts, 'wins', st.wins, 'earn', st.earn) from st, base
       where not exists (select 1 from jsonb_array_elements(g.seasons) q where (q ->> 'gs')::int = st.season)) z), '[]'::jsonb))
from g where exists (select 1 from ep) $$;
revoke all on function public.golfer_record(uuid) from public, anon, authenticated;
grant execute on function public.golfer_record(uuid) to service_role;

-- His page, the record books and the coaches' market all read what's stored on the golfer. The clock writes it only for managers' golfers, so a
-- minute after a tour event goes final this does it for everyone else who played (anyone whose results don't have that event yet).
alter table public.events add column if not exists rec_at timestamptz;
create or replace function public.save_record(ids uuid[]) returns integer language plpgsql security definer set search_path to '' as $$
declare n integer;
begin
  update public.golfers g set
    -- prize money and aces stored on him can hold more than the results do (ace bonuses, Cup shares, aces in the daily events); a coach keeps the wins his fee was set by
    stats = (r.x -> 'stats') || jsonb_build_object('earn', greatest((r.x -> 'stats' ->> 'earn')::numeric, coalesce((g.stats ->> 'earn')::numeric, 0)), 'aces', greatest((r.x -> 'stats' ->> 'aces')::int, coalesce((g.stats ->> 'aces')::int, 0)))
      || case when g.retired then jsonb_build_object('wins', greatest((r.x -> 'stats' ->> 'wins')::int, coalesce((g.stats ->> 'wins')::int, 0))) else '{}'::jsonb end,
    hist = r.x -> 'hist', trophies = r.x -> 'trophies', seasons = r.x -> 'seasons'
  from (select i id, public.golfer_record(i) x from unnest(ids) i) r where r.id = g.id and r.x is not null;
  get diagnostics n = row_count; return n;
end $$;
create or replace function public.save_records() returns integer language plpgsql security definer set search_path to '' as $$
declare e uuid; n integer := 0;
begin
  for e in select id from public.events where tour not like '%:%' and status = 'final' and not coalesce(test, false) and rec_at is null and final_at > now() - interval '3 days' and final_at < now() - interval '60 seconds' order by final_at limit 2 loop
    n := n + public.save_record(array(select p.golfer_id from public.event_players p join public.golfers g on g.id = p.golfer_id where p.event_id = e and not coalesce(g.hist, '[]'::jsonb) @> jsonb_build_array(jsonb_build_object('eid', e))));
    update public.events set rec_at = now() where id = e;
  end loop;
  return n;
end $$;
revoke all on function public.save_record(uuid[]), public.save_records() from public, anon, authenticated;
grant execute on function public.save_record(uuid[]), public.save_records() to service_role;
select cron.schedule('save-records', '* * * * *', 'select public.save_records()');
