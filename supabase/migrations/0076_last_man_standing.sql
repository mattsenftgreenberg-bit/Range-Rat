-- Last Man Standing: the board says who went out on each hole, once that hole's time is up; and the books get a line for it
do $$
declare d text; a text := '''cup'', case when e.tour like ''wc:%''';
begin
  d := pg_get_functiondef('public.event_board(uuid)'::regprocedure);
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'event_board has changed'; end if;
  execute replace(d, a, '''lms'', case when e.meta ? ''lms'' then coalesce((select jsonb_agg(x order by i) from jsonb_array_elements(e.meta -> ''lms'') with ordinality z(x, i) where fin or (x ->> ''h'')::int < vis[1]), ''[]''::jsonb) end, ' || a);
  d := pg_get_functiondef('public.bk_cat(text,text)'::regprocedure); a := 'when e ~ ''Winner Take All';
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'bk_cat has changed'; end if;
  execute replace(d, a, 'when e ~ ''Last Man Standing \$'' then ''lms''' || chr(10) || '    ' || a);
end $$;
