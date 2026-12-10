-- Pros now age one year per season (like juniors, college players and seniors), so career year = age - 14:
-- pros 22-49 are career years 8-35, seniors 50-59 are 36-45, and everyone retires at 60.
-- Every golfer keeps his current age; his career year (and the career years in his season history) move to the new scale.
create or replace function pg_temp.newyr(y int) returns int language sql immutable as $$
  select case when y is null then null when y <= 7 then y when y <= 23 then round(22 + (y - 8) * 1.8)::int - 14 else y + 12 end
$$;
update public.golfers set
  yr = pg_temp.newyr(yr),
  seasons = case when jsonb_typeof(seasons) = 'array' then (select coalesce(jsonb_agg(case when e ? 's' and (e->>'s') ~ '^-?[0-9]+$' then jsonb_set(e, '{s}', to_jsonb(pg_temp.newyr((e->>'s')::int))) else e end order by i), '[]'::jsonb) from jsonb_array_elements(seasons) with ordinality x(e, i)) else seasons end,
  hist = case when jsonb_typeof(hist) = 'array' then (select coalesce(jsonb_agg(case when e ? 's' and (e->>'s') ~ '^-?[0-9]+$' then jsonb_set(e, '{s}', to_jsonb(pg_temp.newyr((e->>'s')::int))) else e end order by i), '[]'::jsonb) from jsonb_array_elements(hist) with ordinality x(e, i)) else hist end
where yr > 7 or seasons::text like '%"s":%' or hist::text like '%"s":%';
