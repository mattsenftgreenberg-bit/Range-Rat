-- Custom events from the Admin page: the choices are in events.cx (h = holes a round, start = first hole, and who plays).
-- Holes keep their numbering everywhere (round * 18 + hole), so a short round simply jumps to the next multiple of 18 when it's over.
alter table public.events add column if not exists cx jsonb;
grant select (cx) on public.events to authenticated;

create or replace function public.holes_at(t numeric, round_min numeric, late_min numeric, brk numeric, h integer)
 returns integer language sql immutable set search_path to '' as $$
  select case when t < 2 * r1 then (18 * floor(t / r1) + floor((t - floor(t / r1) * r1) / p1))::int
              else (select 36 + 18 * k + greatest(0, floor((u - k * per - coalesce(brk, 0)) / p2)) from (select u, per, floor(u / per) k from (select t - 2 * r1 u, p2 * h + coalesce(brk, 0) per) x) y)::int end
  from (select round_min * 60 / 18.0 p1, coalesce(late_min, round_min) * 60 / 18.0 p2, round_min * 60 / 18.0 * h r1) z
$$;

create or replace function public.reg_secs(e events)
 returns numeric language sql immutable set search_path to '' as $$
  select 60 * (least(coalesce(e.rounds, 4), 2) * e.round_min + greatest(coalesce(e.rounds, 4) - 2, 0) * coalesce(e.late_min, e.round_min)) * coalesce((e.cx ->> 'h')::int, 18) / 18.0
    + greatest(coalesce(e.rounds, 4) - 2, 0) * coalesce(e.break_s, 0)
$$;

create or replace function public.visible_holes(e events)
 returns integer[] language sql stable set search_path to '' as $$
  select array_agg(case when e.status = 'final' then 18 else least(18, greatest(0, a - r * 18)) end order by r)
  from generate_series(0, 3) r,
    (select case when e.cx is null then public.holes_at(t, e.round_min, e.late_min, e.break_s) else public.holes_at(t, e.round_min, e.late_min, e.break_s, coalesce((e.cx ->> 'h')::int, 18)) end a
       from (select extract(epoch from (now() - e.starts_at))::numeric t) q) z
$$;

-- event_watch: the same, for custom events; the record books and the world ranking never count a test event
do $do$
declare d text; n text;
begin
  d := pg_get_functiondef('public.event_watch(uuid,uuid)'::regprocedure);
  n := replace(d, 'public.holes_at(t, e.round_min, e.late_min, e.break_s) + 1', 'case when e.cx is null then public.holes_at(t, e.round_min, e.late_min, e.break_s) else public.holes_at(t, e.round_min, e.late_min, e.break_s, coalesce((e.cx ->> ''h'')::int, 18)) end + 1');
  if n = d then raise exception 'event_watch not changed'; end if; execute n;
  d := pg_get_functiondef('public.records_data(integer[])'::regprocedure);
  n := replace(d, 'where status = ''final'' and tour not like ''%:%''', 'where status = ''final'' and not test and tour not like ''%:%''');
  if n = d then raise exception 'records_data not changed'; end if; execute n;
  d := pg_get_functiondef('public.world_ranking()'::regprocedure);
  n := replace(d, 'where e.tour = ''p1'' and e.status = ''final''', 'where e.tour = ''p1'' and not e.test and e.status = ''final''');
  if n = d then raise exception 'world_ranking not changed'; end if; execute n;
end $do$;
