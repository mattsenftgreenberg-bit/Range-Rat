-- The Books page, added up here instead of on the phone: profit and loss by golfer and by kind of event, and the ledger a page at a time.
-- What kind of event a ledger line (or an event's name) belongs to; null when it isn't about an event.
create or replace function public.bk_cat(kind text, note text) returns text
language sql immutable set search_path to '' as $function$
  select case
    when kind not in ('entry', 'refund', 'prize', 'bonus') or note is null then null
    when kind = 'bonus' and t !~ 'in one at the ' and t !~ 'winners. bonus' then null
    when t ~ 'winners. bonus' or e ~ 'World Team Cup' then 'cup'
    when e ~ 'Quick-Fire' then 'qf'
    when e ~ 'Team Match Play' then 'tm'
    when e ~ 'Match Play' then 'mp'
    when e ~ 'Double Up \$' then 'du' || coalesce(substring(e from 'Double Up \$([0-9.]+[KM]?)'), '')
    when e ~ 'Triple Up \$' then 'tu'
    when e ~ 'Winner Take All \$' then 'wta'
    when e ~ 'Shootout \$' then 'so'
    when e ~ 'Par 3 Challenge' then 'p3'
    when e ~ 'Skins \$' then 'sk'
    when e ~ '(The Crown Jewel|The National Open|The Links Championship|The Players. Cup)' then 'maj'
    when e ~ '(Finale|National Championship)' then 'fin'
    else 'tour' end
  from (select note t, case when kind in ('prize', 'bonus') then coalesce(substring(note from ' at the (.*)$'), note)
    when kind = 'refund' then coalesce(substring(note from ' from (.*)$'), note) else note end e) q
$function$;

create or replace function public.my_books(since timestamptz default null) returns jsonb
language sql stable security definer set search_path to '' as $function$
  with me as (select (select auth.uid()) id),
  l as (select l.golfer_id g, l.kind k, case when l.kind in ('lesson', 'gear') then l.area end a, l.amount v, public.bk_cat(l.kind, l.note) c
        from public.ledger l, me where l.manager_id = me.id and (since is null or l.at >= since)),
  m as (select g, k, a, sum(v) v, count(*) n from l group by 1, 2, 3),
  x as (select g, c, -coalesce(sum(v) filter (where k in ('entry', 'refund')), 0) fee, coalesce(sum(v) filter (where k in ('prize', 'bonus')), 0) won from l where c is not null group by 1, 2),
  p as (select case when e.tour like 'tm:%' then null else n.golfer_id end g, public.bk_cat('entry', e.name) c, count(*) n,
          count(*) filter (where q.pos_n = 1) w, count(*) filter (where q.pay > 0) pd, count(q.golfer_id) hp
        from me join public.entries n on n.manager_id = me.id and n.status = 'in' join public.events e on e.id = n.event_id and e.status = 'final' and not e.test
        left join public.event_players q on q.event_id = n.event_id and q.golfer_id = n.golfer_id
        where since is null or e.starts_at >= since group by 1, 2),
  z as (select coalesce(x.g, p.g) g, coalesce(x.c, p.c) c, coalesce(x.fee, 0) fee, coalesce(x.won, 0) won, coalesce(p.n, 0) n, coalesce(p.w, 0) w, coalesce(p.pd, 0) pd, coalesce(p.hp, 0) hp
        from x full join p on coalesce(p.g::text, '') = coalesce(x.g::text, '') and p.c = x.c),
  ids as (select g from m where g is not null union select g from z where g is not null)
  select jsonb_build_object('money', (select coalesce(jsonb_agg(to_jsonb(m)), '[]') from m), 'ev', (select coalesce(jsonb_agg(to_jsonb(z)), '[]') from z),
    'gs', (select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'country', g.country, 'manager_id', g.manager_id, 'stable', g.stable, 'retired', g.retired, 'tour', g.tour, 'yr', g.yr)), '[]')
           from public.golfers g where g.id in (select ids.g from ids)))
$function$;

-- the ledger, newest first, with the page's filters: fam = a family of kinds, cat = a kind of event ('du' takes every Double Up)
create or replace function public.my_ledger(since timestamptz default null, gid uuid default null, fam text default null, cat text default null, lim int default 50, off int default 0) returns jsonb
language sql stable security definer set search_path to '' as $function$
  with l as (select l.id, l.amount, l.kind, l.note, l.at, l.golfer_id, l.area from public.ledger l where l.manager_id = (select auth.uid())
      and (since is null or l.at >= since) and (gid is null or l.golfer_id = gid)
      and (fam is null or fam = case when l.kind = 'lesson' then 'train' when l.kind = 'gear' then 'gear' when l.kind in ('entry', 'refund') then 'entry'
        when l.kind in ('prize', 'bonus', 'nil', 'coaching') then 'win' when l.kind in ('transfer', 'recruit') then 'transfer' else 'other' end)
      and (cat is null or public.bk_cat(l.kind, l.note) like cat || case when cat = 'du' then '%' else '' end))
  select jsonb_build_object('n', count(*), 'sum', coalesce(sum(amount), 0),
    'rows', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from (select * from l order by at desc, id desc limit least(greatest(lim, 1), 200) offset greatest(off, 0)) r)) from l
$function$;
revoke execute on function public.bk_cat(text, text) from public, anon, authenticated;
revoke execute on function public.my_books(timestamptz) from public, anon;
revoke execute on function public.my_ledger(timestamptz, uuid, text, text, int, int) from public, anon;
grant execute on function public.my_books(timestamptz) to authenticated;
grant execute on function public.my_ledger(timestamptz, uuid, text, text, int, int) to authenticated;
