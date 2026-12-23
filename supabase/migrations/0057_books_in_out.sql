-- Money in and money out kept apart, so buying and selling golfers don't cancel out.
create or replace function public.my_books(since timestamptz default null) returns jsonb
language sql stable security definer set search_path to '' as $function$
  with l as materialized (select l.golfer_id g, l.kind k, case when l.kind in ('lesson', 'gear') then l.area end a, l.amount v, l.cat c
        from public.ledger l where l.manager_id = (select auth.uid()) and (since is null or l.at >= since)),
  m as materialized (select g, k, a, sum(v) v, count(*) n from l group by 1, 2, 3, v >= 0),
  nm as materialized (select n.name, public.bk_cat('entry', n.name) c from (select distinct name from public.events) n),
  u as (select g, c, -coalesce(sum(v) filter (where k in ('entry', 'refund')), 0) fee, coalesce(sum(v) filter (where k in ('prize', 'bonus')), 0) won, 0::bigint n, 0::bigint w, 0::bigint pd, 0::bigint hp
          from l where c is not null group by 1, 2
        union all
        select case when e.tour like 'tm:%' then null else n.golfer_id end, case when e.type = 'Major' then 'maj' else nm.c end, 0, 0, count(*),
          count(*) filter (where q.pos_n = 1), count(*) filter (where q.pay > 0), count(q.golfer_id)
        from public.entries n join public.events e on e.id = n.event_id and e.status = 'final' and not e.test join nm on nm.name = e.name
        left join public.event_players q on q.event_id = n.event_id and q.golfer_id = n.golfer_id
        where n.manager_id = (select auth.uid()) and n.status = 'in' and (since is null or e.starts_at >= since) group by 1, 2),
  z as materialized (select g, c, sum(fee) fee, sum(won) won, sum(n) n, sum(w) w, sum(pd) pd, sum(hp) hp from u group by 1, 2)
  select jsonb_build_object('money', (select coalesce(jsonb_agg(to_jsonb(m)), '[]') from m), 'ev', (select coalesce(jsonb_agg(to_jsonb(z)), '[]') from z),
    'gs', (select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'country', g.country, 'manager_id', g.manager_id, 'stable', g.stable, 'retired', g.retired, 'tour', g.tour, 'yr', g.yr)), '[]')
           from public.golfers g where g.id in (select m.g from m union select z.g from z)))
$function$;
