-- Schools' NIL funds: a short history of money in and out, and last season's results paid again at the new, bigger rates
-- (college.ts: NILWIN, NATWIN). Championship money is no longer cut when the funds settle between seasons.
alter table public.colleges add column if not exists log jsonb not null default '[]'::jsonb;
with t as (
  select e.name ev, e.type = 'Finale' nat, e.starts_at at, x->>'school' school, (x->>'pos')::int pos,
    case when e.type = 'Finale' then coalesce((array[125000,75000,50000,40000,30000,20000,16000,14000,12000,10000])[(x->>'pos')::int], 5000)
      else round(coalesce((array[25000,16000,12000,10000,8000,6000,5000,4000,3000,2000])[(x->>'pos')::int], 0) * e.pm) end new,
    round(coalesce((array[15000,8000,5000,3000,3000,1500,1500,1500,1500,1500])[(x->>'pos')::int], 0) * case when e.type = 'Finale' then 4 else e.pm end) old
  from events e, jsonb_array_elements(e.meta->'teams') x
  where e.tour = 'col0' and e.season = 7 and e.status = 'final' and jsonb_typeof(e.meta->'teams') = 'array' and not coalesce(e.test, false)
), d as (
  select school, round((0.6 * sum((new - old) * (not nat)::int) + sum((new - 0.6 * old) * nat::int)) / 100) * 100 more,
    sum(new) got, sum(new * nat::int) natty from t group by 1
), l as (
  select note, -amount a, at, split_part(note, ': NIL deal with ', 2) school, split_part(note, ': NIL deal with ', 1) who from ledger where kind = 'nil' and at > '2026-12-22 12:00+00'
), s as (select school, -sum(a) filter (where at < '2026-12-28 05:00+00') pre, -sum(a) filter (where at >= '2026-12-28 05:00+00') post from l group by 1),
f as (select c.name, c.nil + coalesce(d.more, 0) nil, coalesce(d.got, 0) got, coalesce(s.pre, 0) pre, coalesce(s.post, 0) post from colleges c left join d on d.school = c.name left join s on s.school = c.name),
j as (
  select school, at, jsonb_strip_nulls(jsonb_build_object('t', case when nat then case when pos = 1 then 'Won the National Championship' else 'Finished ' || pos || ' at the National Championship' end when pos = 1 then 'Won the ' || ev else 'Finished ' || pos || ' at the ' || ev end, 'a', new, 's', 7, 'k', case when nat then 'nat' end)) x from t where new > 0
  union all select school, at, jsonb_build_object('t', 'Signed ' || who, 'a', a, 's', case when at < '2026-12-28 05:00+00' then 7 else 8 end) from l
  union all select name, '2026-12-28 05:00+00', jsonb_build_object('t', 'Between seasons', 'a', nil + post - (100000 + got - pre), 's', 8) from f where nil + post <> 100000 + got - pre
), a as (select school, jsonb_agg(x order by at desc) log from j group by 1)
update public.colleges c set nil = f.nil, log = coalesce(a.log, '[]'::jsonb) from f left join a on a.school = f.name where f.name = c.name;
