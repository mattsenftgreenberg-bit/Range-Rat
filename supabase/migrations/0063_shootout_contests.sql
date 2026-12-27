-- The Shootout's closest to the pin and longest drive: the board hands over each contest (events.meta.con) from just before its hole
-- is played, so the page can show the mark to beat. The page names a winner only once the hole is over. Everything else is as it was.
do $m$
declare d text := pg_get_functiondef('public.event_board(uuid)'::regprocedure); a text := '''po'', public.playoff_now(e),';
begin
  if position('''con''' in d) > 0 then return; end if;
  if position(a in d) = 0 then raise exception 'event_board has changed'; end if;
  execute replace(d, a, a || ' ''con'', case when e.meta ? ''con'' then coalesce((select jsonb_agg(c order by (c ->> ''r'')::int, (c ->> ''h'')::int) from jsonb_array_elements(e.meta -> ''con'') c where fin or (c ->> ''r'')::int * 18 + (c ->> ''h'')::int < (select sum(v) from unnest(vis) v) + 2), ''[]''::jsonb) end,');
end $m$;
