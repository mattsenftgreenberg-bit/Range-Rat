-- College golf by school: each school's NIL fund and titles, its season as a team, and which five play for it in each event.
create table if not exists public.colleges (
  name text primary key, nil bigint not null default 100000, wins int not null default 0, natties int not null default 0);
create table if not exists public.college_seasons (
  season int not null, school text not null references public.colleges(name), pts numeric not null default 0, ev int not null default 0,
  wins int not null default 0, best int, natty boolean not null default false, primary key (season, school));
alter table public.colleges enable row level security;
alter table public.college_seasons enable row level security;
revoke all on public.colleges, public.college_seasons from anon, authenticated;
grant select on public.colleges, public.college_seasons to authenticated;
grant all on public.colleges, public.college_seasons to service_role;
drop policy if exists "read colleges" on public.colleges;
create policy "read colleges" on public.colleges for select to authenticated using (true);
drop policy if exists "read college seasons" on public.college_seasons;
create policy "read college seasons" on public.college_seasons for select to authenticated using (true);
alter table public.event_players add column if not exists team text;
create index if not exists golfers_college_active on public.golfers (college) where tour = 'col0' and not retired;

create or replace function public.event_board(eid uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $function$
declare e public.events; vis int[]; fin boolean; res jsonb; cutshown boolean;
begin
  select * into e from public.events where id = eid;
  if not found then return null; end if;
  fin := e.status = 'final';
  vis := public.visible_holes(e);
  cutshown := fin or vis[case when e.type = 'Shootout' then 1 else 2 end] = 18;
  select jsonb_agg(jsonb_build_object(
      'id', g.id, 'name', g.name, 'country', g.country, 'college', g.college, 'stable', g.stable, 'yr', g.yr,
      'color', g.color, 'cos', g.cos, 'team', p.team,
      'mine', g.manager_id = (select auth.uid()), 'managed', g.manager_id is not null,
      'sk', g.sk, 'eq', g.eq, 'conf', g.conf, 'fatigue', g.fatigue, 'odds0', p.odds0,
      'scores', (select coalesce(jsonb_agg(
          (select coalesce(jsonb_agg(x order by i), '[]'::jsonb) from jsonb_array_elements(rs) with ordinality s(x, i) where i <= vis[ri::int])
          order by ri), '[]'::jsonb)
        from jsonb_array_elements(p.scores) with ordinality rr(rs, ri) where vis[ri::int] > 0),
      'cut', case when cutshown then p.cut else false end,
      'pos', case when fin then p.pos end, 'pos_n', case when fin then p.pos_n end,
      'pts', case when fin then p.pts end, 'pay', case when fin then p.pay end, 'won', case when fin then p.won end,
      'extra', case when fin then p.extra end,
      'live', case when e.tour like 'qf%' and not fin then jsonb_build_object(
        'gir', (select coalesce(sum(gv::int), 0) from jsonb_array_elements(coalesce(p.extra -> 'r', '[]')) with ordinality rr(rv, ri),
                  jsonb_array_elements_text(rv -> 'g') with ordinality gg(gv, gi) where gi <= vis[ri::int]),
        'drive', (select coalesce(max(dv::int), 0) from jsonb_array_elements(coalesce(p.extra -> 'r', '[]')) with ordinality rr(rv, ri),
                  jsonb_array_elements_text(rv -> 'd') with ordinality dd(dv, di) where di <= vis[ri::int]),
        'ud', (select coalesce(sum(uv::int), 0) from jsonb_array_elements(coalesce(p.extra -> 'r', '[]')) with ordinality rr(rv, ri),
                  jsonb_array_elements_text(coalesce(rv -> 'u', '[]')) with ordinality uu(uv, ui) where ui <= vis[ri::int])) end))
    into res
  from public.event_players p join public.golfers g on g.id = p.golfer_id
  where p.event_id = eid;
  return jsonb_build_object('event', to_jsonb(e) - 'meta' - 'cut_line' || jsonb_build_object('cut_line', case when cutshown then e.cut_line end), 'wind', (select jsonb_agg(w order by i) from jsonb_array_elements(coalesce(e.meta -> 'wind', '[]')) with ordinality x(w, i) where vis[i::int] > 0), 'vis', to_jsonb(vis), 'now', now(), 'teams', case when fin then e.meta -> 'teams' end, 'players', coalesce(res, '[]'::jsonb));
end $function$;

-- a golfer's winnings include his share of a college team prize
create or replace function public.my_results(since timestamptz) returns table (
  event_id uuid, name text, tour text, starts_at timestamptz, fee bigint, purse bigint, field int,
  golfer_id uuid, golfer text, country text, pos text, pos_n int, pay bigint, cut boolean, ev_par int, doubled boolean, aces int, rounds jsonb)
language sql stable security definer set search_path = '' as $$
  select e.id, e.name, e.tour, e.starts_at, x.fee::bigint, e.purse::bigint, e.field, p.golfer_id, g.name, g.country, p.pos, p.pos_n, (coalesce(p.pay,0) + coalesce((p.extra->>'tpay')::numeric,0))::bigint, p.cut, p.ev_par::int,
    coalesce((p.extra->>'doubled')::boolean, false), coalesce((p.extra->>'aces')::int, 0),
    (select jsonb_agg((select sum(v::int) from jsonb_array_elements_text(r) v)) from jsonb_array_elements(coalesce(p.scores, '[]'::jsonb)) r)
  from public.entries x
  join public.events e on e.id = x.event_id and e.status = 'final' and e.starts_at > since
  join public.event_players p on p.event_id = x.event_id and p.golfer_id = x.golfer_id
  join public.golfers g on g.id = x.golfer_id
  where x.manager_id = (select auth.uid()) and x.status = 'in'
  order by e.starts_at desc, p.pos_n nulls last
  limit 400;
$$;
revoke execute on function public.my_results(timestamptz) from public, anon;
grant execute on function public.my_results(timestamptz) to authenticated;
