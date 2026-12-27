-- World Team Cup bracket: events of five rounds, with a break before every round (events.break_s) while the next meetings go up.
-- ev_holes: how many holes of an event have been played t seconds in, as round * 18 + hole, for any kind of event.
create or replace function public.ev_holes(e public.events, t numeric) returns integer
language sql immutable set search_path to '' as $function$
  select case when coalesce(e.rounds, 4) > 4 then
      (select case when t < 0 then 0 else (18 * floor(t / per) + least(18, floor((t - floor(t / per) * per) / (e.round_min * 60 / 18.0))))::int end
         from (select e.round_min * 60 + coalesce(e.break_s, 0) per) q)
    when e.cx is null then public.holes_at(t, e.round_min, e.late_min, e.break_s)
    else public.holes_at(t, e.round_min, e.late_min, e.break_s, coalesce((e.cx ->> 'h')::int, 18)) end
$function$;
create or replace function public.visible_holes(e public.events) returns integer[]
language sql stable set search_path to '' as $function$
  select array_agg(case when e.status = 'final' then 18 else least(18, greatest(0, a - r * 18)) end order by r)
  from generate_series(0, greatest(4, coalesce(e.rounds, 4)) - 1) r,
    (select public.ev_holes(e, extract(epoch from (now() - e.starts_at))::numeric) a) z
$function$;
create or replace function public.reg_secs(e public.events) returns numeric
language sql immutable set search_path to '' as $function$
  select case when coalesce(e.rounds, 4) > 4 then 60 * e.rounds * e.round_min + (e.rounds - 1) * coalesce(e.break_s, 0) else
    60 * (least(coalesce(e.rounds, 4), 2) * e.round_min + greatest(coalesce(e.rounds, 4) - 2, 0) * coalesce(e.late_min, e.round_min)) * coalesce((e.cx ->> 'h')::int, 18) / 18.0
    + greatest(coalesce(e.rounds, 4) - 2, 0) * coalesce(e.break_s, 0) end
$function$;
do $$ declare d text; n text; begin
  d := pg_get_functiondef('public.event_watch(uuid,uuid)'::regprocedure);
  n := replace(d, 'when e.status = ''final'' then 72 when', 'when e.status = ''final'' then 18 * greatest(4, n) when');
  n := replace(n, 'case when e.cx is null then public.holes_at(t, e.round_min, e.late_min, e.break_s) else public.holes_at(t, e.round_min, e.late_min, e.break_s, coalesce((e.cx ->> ''h'')::int, 18)) end + 1', 'public.ev_holes(e, t) + 1');
  if n = d or position('ev_holes' in n) = 0 or position('greatest(4' in n) = 0 then raise exception 'event_watch not changed'; end if; execute n;
end $$;
revoke execute on function public.ev_holes(public.events, numeric) from public, anon, authenticated;
