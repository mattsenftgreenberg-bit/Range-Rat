-- Rival rosters' daily training: write many golfers' skills in one go.
create or replace function public.set_sk(rows jsonb) returns integer language sql security definer set search_path = '' as $$
  with u as (update public.golfers g set sk = r.sk, best = greatest(coalesce(g.best, 0), r.best)
    from jsonb_to_recordset(rows) as r(id uuid, sk jsonb, best real) where g.id = r.id and g.manager_id is null returning 1)
  select count(*)::int from u;
$$;
revoke all on function public.set_sk(jsonb) from public, anon, authenticated;
grant execute on function public.set_sk(jsonb) to service_role;
