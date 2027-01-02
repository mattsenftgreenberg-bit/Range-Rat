-- School points now work like a golfer's: the same points for each place (500, 300, 190, ...), times the event's pm, added up over the season.
-- Every team result is kept in events.meta.teams, so past seasons are worked out again from those.
with p as (select array[500,300,190,135,110,100,90,85,80,75,70,65,60,57,55,53,51,49,47,45,43,41,39,37,35.5,34,32.5,31,29.5,28]::numeric[] a)
update public.events e set meta = jsonb_set(e.meta::jsonb, '{teams}', (select jsonb_agg(t || jsonb_build_object('pts', round(p.a[(t->>'pos')::int] * e.pm::numeric, 1)) order by o) from p, jsonb_array_elements(e.meta::jsonb->'teams') with ordinality x(t, o)))
where e.tour = 'col0' and not e.test and e.status = 'final' and jsonb_typeof(e.meta::jsonb->'teams') = 'array' and jsonb_array_length(e.meta::jsonb->'teams') > 0;
update public.college_seasons c set pts = r.pts
from (select e.season, t->>'school' school, sum((t->>'pts')::numeric) pts from public.events e, jsonb_array_elements(e.meta::jsonb->'teams') t where e.tour = 'col0' and not e.test and e.status = 'final' group by 1, 2) r
where r.season = c.season and r.school = c.school;
