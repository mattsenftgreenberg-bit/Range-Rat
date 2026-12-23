-- Rounds 3 and 4 of tour events are played in twos, so their holes last longer (late_min minutes a round), and a tie at the
-- top is settled by sudden death shown on the clock after the last round (events.meta.playoff, shots stored as an extra round).
alter table public.events add column if not exists late_min numeric;
grant select (late_min) on public.events to authenticated;

-- holes over (or, with a lead, begun) so many seconds into an event
create or replace function public.holes_at(t numeric, round_min numeric, late_min numeric) returns int
language sql immutable set search_path to '' as $function$
  select case when t < round_min * 120 then floor(t / (round_min * 60 / 18.0))
              else 36 + floor((t - round_min * 120) / (coalesce(late_min, round_min) * 60 / 18.0)) end::int
$function$;
-- seconds from the start to the end of the last round
create or replace function public.reg_secs(e public.events) returns numeric
language sql immutable set search_path to '' as $function$
  select 60 * (least(coalesce(e.rounds, 4), 2) * e.round_min + greatest(coalesce(e.rounds, 4) - 2, 0) * coalesce(e.late_min, e.round_min))
$function$;
create or replace function public.visible_holes(e public.events) returns int[]
language sql stable set search_path to '' as $function$
  select array_agg(case when e.status = 'final' then 18 else
    least(18, greatest(0, public.holes_at(extract(epoch from (now() - e.starts_at))::numeric, e.round_min, e.late_min) - r * 18)) end order by r)
  from generate_series(0, 3) r;
$function$;
revoke execute on function public.holes_at(numeric, numeric, numeric) from public, anon, authenticated;
revoke execute on function public.reg_secs(public.events) from public, anon, authenticated;
revoke execute on function public.visible_holes(public.events) from public, anon, authenticated;

create or replace function public.event_watch(eid uuid, gid uuid) returns jsonb
language plpgsql stable security definer set search_path to '' as $function$
declare e public.events; t numeric; upto int; n int; ptime numeric; res jsonb;
begin
  select * into e from public.events where id = eid;
  if not found then return '[]'::jsonb; end if;
  t := extract(epoch from (now() - e.starts_at)) + 10; n := coalesce(e.rounds, 4);
  upto := case when e.status = 'final' then 72 when t < 0 then 0 else public.holes_at(t, e.round_min, e.late_min) + 1 end;
  ptime := t - public.reg_secs(e);
  select coalesce(jsonb_agg(jsonb_build_object('round', s.round, 'hole', s.hole, 'shots', s.shots, 'mood', s.mood, 'run', s.run) order by s.round, s.hole), '[]'::jsonb)
    into res from public.event_shots s
  where s.event_id = eid and s.golfer_id = gid
    and case when s.round < n then s.round * 18 + s.hole < upto
             else e.status = 'final' or ptime >= (e.meta -> 'playoff' -> 'at' ->> s.hole)::numeric end;
  return res;
end $function$;

-- what may be shown of a playoff now: who's in it, when each hole begun so far started, and the scores of the holes that are over
create or replace function public.playoff_now(e public.events) returns jsonb
language sql stable set search_path to '' as $function$
  select case when p is null or (e.status <> 'final' and t < 0) then null else jsonb_build_object('ids', p -> 'ids',
    'at', (select coalesce(jsonb_agg(v order by i), '[]') from jsonb_array_elements(p -> 'at') with ordinality a(v, i) where e.status = 'final' or i = 1 or t + 10 >= v::text::numeric),
    'holes', (select coalesce(jsonb_agg(h order by i), '[]') from jsonb_array_elements(p -> 'holes') with ordinality x(h, i)
              where e.status = 'final' or t >= coalesce((p -> 'at' ->> i::int)::numeric, (p ->> 'end')::numeric)),
    'win', case when e.status = 'final' or t >= (p ->> 'end')::numeric then p -> 'win' end) end
  from (select e.meta -> 'playoff' p, extract(epoch from (now() - e.starts_at))::numeric - public.reg_secs(e) t) q
$function$;
revoke execute on function public.playoff_now(public.events) from public, anon, authenticated;

-- the leaderboard gets the playoff so far as 'po' (the rest of event_board is unchanged)
do $do$
declare d text := pg_get_functiondef('public.event_board(uuid)'::regprocedure); a text := '''now'', now(),';
begin
  if position('playoff_now' in d) = 0 then
    if position(a in d) = 0 then raise exception 'event_board has changed'; end if;
    execute replace(d, a, a || ' ''po'', public.playoff_now(e),');
  end if;
end $do$;
