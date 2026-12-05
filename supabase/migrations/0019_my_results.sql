-- Your golfers' finishes in recent finished events: one row per golfer you entered (by hand or automatically).
create or replace function public.my_results(since timestamptz) returns table (
  event_id uuid, name text, tour text, starts_at timestamptz, fee bigint, purse bigint, field int,
  golfer_id uuid, golfer text, country text, pos text, pos_n int, pay bigint, cut boolean, ev_par int, doubled boolean, aces int, rounds jsonb)
language sql stable security definer set search_path = '' as $$
  select e.id, e.name, e.tour, e.starts_at, x.fee::bigint, e.purse::bigint, e.field, p.golfer_id, g.name, g.country, p.pos, p.pos_n, p.pay::bigint, p.cut, p.ev_par::int,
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
