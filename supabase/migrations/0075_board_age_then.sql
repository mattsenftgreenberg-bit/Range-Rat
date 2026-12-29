-- On an event from an earlier season, the board gives each golfer's career year as it was then (a retired golfer's year stopped when he did)
do $$
declare d text; a text := '''yr'', g.yr,';
begin
  d := pg_get_functiondef('public.event_board(uuid)'::regprocedure);
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'event_board has changed'; end if;
  execute replace(d, a, '''yr'', case when g.retired then g.yr else greatest(1, g.yr - greatest(0, (select w.season from public.world w where w.id = 1) - e.season)) end,');
end $$;
