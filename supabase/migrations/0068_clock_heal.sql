-- An event closed by a call that was cut off before its field was set (Dec 28 2026): no round may be played in it, and the clock is called to start it again (healLocks).
do $m$
declare d text := pg_get_functiondef('public.clock_due(boolean)'::regprocedure); a text := 'and coalesce(e.rounds_done, 0) < coalesce(e.rounds, 4) and (e.sim_claim is null'; b text := '  if (select last_main from public.clock_gate)';
begin
  if position('''heal''' in d) > 0 then return; end if;
  if position(a in d) = 0 or position(b in d) = 0 then raise exception 'clock_due has changed'; end if;
  d := replace(d, a, 'and coalesce(e.field, 0) > 0 ' || a);
  execute replace(d, b, '  if exists (select 1 from public.events e where e.status = ''locked'' and coalesce(e.field, 0) = 0 and (e.sim_claim is null or e.sim_claim < now() - interval ''90 seconds'')) then return ''heal''; end if;' || chr(10) || b);
end $m$;
