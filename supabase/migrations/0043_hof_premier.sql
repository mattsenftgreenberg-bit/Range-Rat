-- Hall of Fame counts the Premier Tour only: the records query also returns each golfer's Premier Tour prize money.
create or replace function public.records_data(pars int[]) returns jsonb
language sql stable security definer set search_path = '' as $$
with ev as (
  select id, name, tour, type, season, ci, coalesce(rounds, 4) rounds from public.events
   where status = 'final' and tour not like '%:%' and type in ('Standard', 'Small', 'Signature', 'Major', 'Finale')
), ep as (
  select p.event_id, p.golfer_id, p.scores, p.ev_par, p.won, p.cut, p.pay, ev.name, ev.tour, ev.type, ev.season, ev.ci, ev.rounds
    from public.event_players p join ev on ev.id = p.event_id
), wins as (
  select w.golfer_id, w.tour, w.type, w.season, w.name, w.ev_par,
         (select min(q.ev_par) from public.event_players q where q.event_id = w.event_id and q.golfer_id <> w.golfer_id and not coalesce(q.cut, false)) runner
    from ep w where w.won
), rnd as (
  select ep.golfer_id, ep.tour, ep.name, ep.season, r.i,
         (select sum(x::int) from jsonb_array_elements_text(r.v) x) - pars[ep.ci + 1] topar
    from ep, jsonb_array_elements(coalesce(ep.scores, '[]'::jsonb)) with ordinality r(v, i)
   where jsonb_typeof(r.v) = 'array' and jsonb_array_length(r.v) = 18 and pars[ep.ci + 1] is not null
), rnd_top as (
  select * from (select rnd.*, row_number() over (partition by tour order by topar, season) rn from rnd) z where rn <= 10
), tot as (
  select ep.golfer_id, ep.tour, ep.name, ep.season, ep.ev_par from ep
   where ep.rounds = 4 and jsonb_array_length(coalesce(ep.scores, '[]'::jsonb)) = 4 and not coalesce(ep.cut, false) and ep.ev_par is not null
), tot_top as (
  select * from (select tot.*, row_number() over (partition by tour order by ev_par, season) rn from tot) z where rn <= 10
), du as (
  select p.golfer_id, split_part(e.tour, ':', 2) tour from public.event_players p join public.events e on e.id = p.event_id
   where e.status = 'final' and e.tour ~ '^d[abc]:' and p.won
)
select jsonb_build_object(
  'wins', coalesce((select jsonb_agg(wins) from wins), '[]'::jsonb),
  'rounds', coalesce((select jsonb_agg(jsonb_build_object('golfer_id', golfer_id, 'tour', tour, 'name', name, 'season', season, 'r', i, 'v', topar)) from rnd_top), '[]'::jsonb),
  'totals', coalesce((select jsonb_agg(jsonb_build_object('golfer_id', golfer_id, 'tour', tour, 'name', name, 'season', season, 'v', ev_par)) from tot_top), '[]'::jsonb),
  'du', coalesce((select jsonb_agg(du) from du), '[]'::jsonb),
  'p1earn', coalesce((select jsonb_agg(jsonb_build_object('golfer_id', golfer_id, 'v', v)) from (select golfer_id, sum(coalesce(pay, 0)) v from ep where tour = 'p1' group by 1 having sum(coalesce(pay, 0)) > 0) z), '[]'::jsonb)
);
$$;
revoke all on function public.records_data(int[]) from public, anon, authenticated;
grant execute on function public.records_data(int[]) to service_role;

select public.refresh_records_raw();
