-- Each ledger line keeps the kind of event it's about, worked out once when it's written, so the Books page adds up quickly.
alter table public.ledger add column if not exists cat text;

create or replace function public.ledger_fill() returns trigger language plpgsql security definer set search_path to '' as $function$
begin
  if new.golfer_id is null then new.golfer_id := public.ledger_golfer(new.manager_id, new.kind, new.note); end if;
  if new.cat is null then new.cat := public.bk_cat(new.kind, new.note); end if;
  return new;
end $function$;
revoke execute on function public.ledger_fill() from public, anon, authenticated;

update public.ledger set cat = public.bk_cat(kind, note) where cat is null and kind in ('entry', 'refund', 'prize', 'bonus');
-- majors played before they got their names were paid under the old event names
update public.ledger l set cat = 'maj' from public.events e join public.event_players p on p.event_id = e.id
  where e.type = 'Major' and l.cat = 'tour' and l.kind = 'prize' and l.golfer_id = p.golfer_id and l.amount = p.pay and l.at between e.starts_at and e.starts_at + interval '24 hours';

create or replace function public.my_books(since timestamptz default null) returns jsonb
language sql stable security definer set search_path to '' as $function$
  with l as materialized (select l.golfer_id g, l.kind k, case when l.kind in ('lesson', 'gear') then l.area end a, l.amount v, l.cat c
        from public.ledger l where l.manager_id = (select auth.uid()) and (since is null or l.at >= since)),
  m as materialized (select g, k, a, sum(v) v, count(*) n from l group by 1, 2, 3),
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

create or replace function public.my_ledger(since timestamptz default null, gid uuid default null, fam text default null, cat text default null, lim int default 50, off int default 0) returns jsonb
language sql stable security definer set search_path to '' as $function$
  with l as materialized (select l.id, l.amount, l.kind, l.note, l.at, l.golfer_id, l.area from public.ledger l where l.manager_id = (select auth.uid())
      and (my_ledger.since is null or l.at >= my_ledger.since) and (my_ledger.gid is null or l.golfer_id = my_ledger.gid)
      and (my_ledger.fam is null or my_ledger.fam = case when l.kind = 'lesson' then 'train' when l.kind = 'gear' then 'gear' when l.kind in ('entry', 'refund') then 'entry'
        when l.kind in ('prize', 'bonus', 'nil', 'coaching') then 'win' when l.kind in ('transfer', 'recruit') then 'transfer' else 'other' end)
      and (my_ledger.cat is null or l.cat = my_ledger.cat or (my_ledger.cat = 'du' and l.cat like 'du%')))
  select jsonb_build_object('n', count(*), 'sum', coalesce(sum(amount), 0),
    'rows', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from (select * from l order by at desc, id desc limit least(greatest(lim, 1), 200) offset greatest(off, 0)) r)) from l
$function$;
