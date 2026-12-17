-- Records page. Shot feats (longest drive, longest hole-in-one, longest putt holed) are kept from each event as it finishes,
-- because shot detail is only kept for 3 days. Everything else is worked out hourly from results into records_cache.
create table if not exists public.feats (
  id bigint generated always as identity primary key,
  kind text not null,              -- drive | ace | putt
  v real not null,                 -- yards (drive, ace) or feet (putt)
  golfer_id uuid,
  golfer text not null,
  stable text,
  event_id uuid,
  event text,
  tour text,                       -- jr, col0, p1, p2, p3, c1, c2
  season int,
  at timestamptz not null default now()
);
create index if not exists feats_kind_v on public.feats (kind, v desc);
alter table public.feats enable row level security;
revoke all on public.feats from anon, authenticated;

create table if not exists public.records_cache (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  at timestamptz not null default now()
);
alter table public.records_cache enable row level security;
revoke all on public.records_cache from anon, authenticated;
grant select on public.records_cache to authenticated;
create policy "Everyone reads the records" on public.records_cache for select to authenticated using (true);

-- the heavy part of the records, done in the database: wins, lowest rounds and totals, winning margins, Double Up wins.
-- pars[ci+1] is each course's par (the engine knows the courses, so the caller passes them in).
create or replace function public.records_data(pars int[]) returns jsonb
language sql stable security definer set search_path = '' as $$
with ev as (
  select id, name, tour, type, season, ci, coalesce(rounds, 4) rounds from public.events
   where status = 'final' and tour not like '%:%' and type in ('Standard', 'Small', 'Signature', 'Finale')
), ep as (
  select p.event_id, p.golfer_id, p.scores, p.ev_par, p.won, p.cut, ev.name, ev.tour, ev.type, ev.season, ev.ci, ev.rounds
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
  'du', coalesce((select jsonb_agg(du) from du), '[]'::jsonb)
);
$$;
revoke all on function public.records_data(int[]) from public, anon, authenticated;
grant execute on function public.records_data(int[]) to service_role;

-- nightly cleanup also keeps the feats table small: the best 40 of each kind on each tour
create or replace function public.prune_history() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a int; b int; c int; d int;
begin
  delete from public.event_shots s using public.events e
   where e.id = s.event_id and e.status = 'final' and e.starts_at < now() - interval '3 days';
  get diagnostics a = row_count;
  delete from public.event_players p using public.events e
   where e.id = p.event_id and e.status = 'final' and e.tour like 'qf:%' and e.starts_at < now() - interval '3 days' and not p.managed;
  get diagnostics b = row_count;
  delete from cron.job_run_details where end_time < now() - interval '1 day';
  get diagnostics c = row_count;
  delete from public.feats f where f.id in (
    select id from (select id, row_number() over (partition by kind, tour order by v desc, at) rn from public.feats) z where rn > 40);
  get diagnostics d = row_count;
  return jsonb_build_object('shots', a, 'players', b, 'cron', c, 'feats', d);
end $$;
revoke all on function public.prune_history() from public, anon, authenticated;
grant execute on function public.prune_history() to service_role;
