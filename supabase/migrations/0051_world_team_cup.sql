-- The World Team Cup: nations of four on Saturdays. The board shows who's playing for whom and the pairings; round 2's draw
-- depends on round 1, so it stays hidden until round 1 has been shown in full. Champions are kept for the record books.
create table if not exists public.cup_champs (
  season int primary key, nation text not null, name text not null, flag text, pts numeric, runner text, golfers jsonb not null default '[]');
alter table public.cup_champs enable row level security;
revoke all on public.cup_champs from anon, authenticated;
grant select on public.cup_champs to authenticated;
grant all on public.cup_champs to service_role;
drop policy if exists "read cup champs" on public.cup_champs;
create policy "read cup champs" on public.cup_champs for select to authenticated using (true);
do $$
declare src text := pg_get_functiondef('public.event_board(uuid)'::regprocedure);
begin
  if src not like '%''cup''%' then
    src := replace(src, '''teams'', case when fin', '''cup'', case when e.tour like ''wc:%'' then (e.meta -> ''cup'') - case when fin or vis[1] = 18 then '''' else ''r2'' end end, ''teams'', case when fin');
    if src not like '%''cup''%' then raise exception 'event_board not patched'; end if;
    execute src;
  end if;
end $$;
