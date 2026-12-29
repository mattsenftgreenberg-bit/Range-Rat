-- Last Man Standing: the last three play the 17th and 18th together, so those holes last late_min (a round's worth) and each has break_s before it.
-- The same sums as lmsT and lmsEnd in js/core.js. Events without late_min keep one pace.
create or replace function public.ev_holes(e public.events, t numeric) returns integer language sql immutable set search_path to '' as $$
  select case
    when e.type = 'Last Man Standing' and e.late_min is not null then
      (select case when t < 16 * p1 then floor(t / p1) else 16 + floor((t - 16 * p1) / (coalesce(e.break_s, 0) + e.late_min * 60 / 18.0)) end::int from (select e.round_min * 60 / 18.0 p1) q)
    when coalesce(e.rounds, 4) > 4 then
      (select case when t < 0 then 0 else (18 * floor(t / per) + least(18, floor((t - floor(t / per) * per) / (e.round_min * 60 / 18.0))))::int end
         from (select e.round_min * 60 + coalesce(e.break_s, 0) per) q)
    when e.cx is null then public.holes_at(t, e.round_min, e.late_min, e.break_s)
    else public.holes_at(t, e.round_min, e.late_min, e.break_s, coalesce((e.cx ->> 'h')::int, 18)) end
$$;
create or replace function public.reg_secs(e public.events) returns numeric language sql immutable set search_path to '' as $$
  select case
    when e.type = 'Last Man Standing' and e.late_min is not null then 16 * e.round_min * 60 / 18.0 + 2 * (coalesce(e.break_s, 0) + e.late_min * 60 / 18.0)
    when coalesce(e.rounds, 4) > 4 then 60 * e.rounds * e.round_min + (e.rounds - 1) * coalesce(e.break_s, 0) else
    60 * (least(coalesce(e.rounds, 4), 2) * e.round_min + greatest(coalesce(e.rounds, 4) - 2, 0) * coalesce(e.late_min, e.round_min)) * coalesce((e.cx ->> 'h')::int, 18) / 18.0
    + greatest(coalesce(e.rounds, 4) - 2, 0) * coalesce(e.break_s, 0) end
$$;
