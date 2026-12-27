-- The Books page took over 8 seconds for a big roster and was cut off: it read every one of a manager's results out of event_players, which holds whole
-- scorecards. These two indexes hold just the few numbers it adds up, and my_books looks only at managers' golfers (every entry is one) so it can use them.
create index if not exists event_players_books on public.event_players (event_id, golfer_id) include (pos_n, pay) where managed;
create index if not exists ledger_books on public.ledger (manager_id, at) include (golfer_id, kind, area, amount, cat);
-- keep them quick to read as rows are added
alter table public.event_players set (autovacuum_vacuum_scale_factor = 0.03, autovacuum_vacuum_insert_scale_factor = 0.03);
alter table public.ledger set (autovacuum_vacuum_insert_scale_factor = 0.03);
do $m$
declare d text := pg_get_functiondef('public.my_books(timestamptz)'::regprocedure); a text := 'on q.event_id = n.event_id and q.golfer_id = n.golfer_id';
begin
  if position('and q.managed' in d) > 0 then return; end if;
  if position(a in d) = 0 then raise exception 'my_books has changed'; end if;
  execute replace(d, a, a || ' and q.managed');
end $m$;
