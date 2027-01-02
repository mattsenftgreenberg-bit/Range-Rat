-- Keep the database small: three days after a Double Up, Triple Up, Shootout or Par 3 Challenge, the computer golfers outside its top ten go (as in
-- Quick-Fires). Managers' golfers and winners always stay. Skins, Last Man Standing and Winner Take All keep everyone: their boards need the whole field.
do $do$
declare d text := pg_get_functiondef('public.prune_history(integer)'::regprocedure);
begin
  if position('specials' in d) = 0 then
    d := replace(d, 'declare a int; b int; c int; d int;', 'declare a int; b int; c int; d int; f int;');
    d := replace(d, '  delete from cron.job_run_details', $x$  delete from public.event_players p where p.ctid = any (array(
    select x.ctid from public.events e join public.event_players x on x.event_id = e.id
     where e.status = 'final' and left(e.tour, 3) in ('da:', 'db:', 'dc:') and e.name ~ '^(Double Up|Triple Up|Shootout|Par 3 Challenge)' and e.starts_at < now() - interval '3 days' and e.starts_at > now() - interval '30 days'
       and not x.managed and not coalesce(x.won, false) and coalesce(x.pos_n, 999) > 10 limit lim));
  get diagnostics f = row_count;
  delete from cron.job_run_details$x$);
    d := replace(d, $x$'players', b,$x$, $x$'players', b, 'specials', f,$x$);
    if position('specials' in d) = 0 or position('f int' in d) = 0 then raise exception 'prune_history has changed'; end if;
    execute d;
  end if;
end $do$;
