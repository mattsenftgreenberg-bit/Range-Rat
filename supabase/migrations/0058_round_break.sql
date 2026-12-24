-- A short break (break_s seconds) before rounds 3 and 4, so the pairings are known and shown before anyone tees off.
alter table public.events add column if not exists break_s int;
grant select (break_s) on public.events to authenticated;

-- holes over (or, with a lead, begun) so many seconds into an event; none pass during a break
create or replace function public.holes_at(t numeric, round_min numeric, late_min numeric, brk numeric) returns int
language sql immutable set search_path to '' as $function$
  select case when t < round_min * 120 then floor(t / (round_min * 60 / 18.0))
              else (select 36 + 18 * k + greatest(0, floor((u - k * per - b) / (l * 60 / 18.0)))
                    from (select u, b, l, per, floor(u / per) k from (select t - round_min * 120 u, coalesce(brk, 0) b, coalesce(late_min, round_min) l, coalesce(late_min, round_min) * 60 + coalesce(brk, 0) per) x) y) end::int
$function$;
create or replace function public.reg_secs(e public.events) returns numeric
language sql immutable set search_path to '' as $function$
  select 60 * (least(coalesce(e.rounds, 4), 2) * e.round_min + greatest(coalesce(e.rounds, 4) - 2, 0) * coalesce(e.late_min, e.round_min))
    + greatest(coalesce(e.rounds, 4) - 2, 0) * coalesce(e.break_s, 0)
$function$;
create or replace function public.visible_holes(e public.events) returns int[]
language sql stable set search_path to '' as $function$
  select array_agg(case when e.status = 'final' then 18 else
    least(18, greatest(0, public.holes_at(extract(epoch from (now() - e.starts_at))::numeric, e.round_min, e.late_min, e.break_s) - r * 18)) end order by r)
  from generate_series(0, 3) r;
$function$;
create or replace function public.event_watch(eid uuid, gid uuid) returns jsonb
language plpgsql stable security definer set search_path to '' as $function$
declare e public.events; t numeric; upto int; n int; ptime numeric; res jsonb;
begin
  select * into e from public.events where id = eid;
  if not found then return '[]'::jsonb; end if;
  t := extract(epoch from (now() - e.starts_at)) + 10; n := coalesce(e.rounds, 4);
  upto := case when e.status = 'final' then 72 when t < 0 then 0 else public.holes_at(t, e.round_min, e.late_min, e.break_s) + 1 end;
  ptime := t - public.reg_secs(e);
  select coalesce(jsonb_agg(jsonb_build_object('round', s.round, 'hole', s.hole, 'shots', s.shots, 'mood', s.mood, 'run', s.run) order by s.round, s.hole), '[]'::jsonb)
    into res from public.event_shots s
  where s.event_id = eid and s.golfer_id = gid
    and case when s.round < n then s.round * 18 + s.hole < upto
             else e.status = 'final' or ptime >= (e.meta -> 'playoff' -> 'at' ->> s.hole)::numeric end;
  return res;
end $function$;
revoke execute on function public.holes_at(numeric, numeric, numeric, numeric) from public, anon, authenticated;
