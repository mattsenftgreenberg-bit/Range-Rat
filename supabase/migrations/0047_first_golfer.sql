-- One free first golfer per roster, ever: set the moment he is signed (or the manager signs anyone).
alter table public.managers add column if not exists started boolean not null default false;
update public.managers m set started = true
 where exists (select 1 from public.golfers g where g.manager_id = m.id)
    or exists (select 1 from public.ledger l where l.manager_id = m.id);
