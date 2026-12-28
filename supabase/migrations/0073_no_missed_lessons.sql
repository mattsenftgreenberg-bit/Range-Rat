-- Nobody misses a day's training. golfers.drilled is the last day (New York) whose sessions a golfer has had in full; a new golfer starts "done
-- through yesterday". The clock trains everyone who is behind and saves the date with the gains, so a run that's cut off is finished by the next one.
alter table public.golfers add column if not exists drilled date not null default (((now() at time zone 'America/New_York')::date) - 1);
create or replace function public.save_drills(rows jsonb, day date) returns integer language sql security definer set search_path = '' as $$
  with u as (update public.golfers g set sk = r.sk, best = greatest(coalesce(g.best, 0), r.best), drilled = day
    from jsonb_to_recordset(rows) as r(id uuid, sk jsonb, best real) where g.id = r.id and g.manager_id is null and g.drilled < day returning 1)
  select count(*)::int from u;
$$;
-- only one call at a time may do the night's training (the claim runs out by itself if that call dies)
alter table public.clock_gate add column if not exists drill_claim timestamptz;
create or replace function public.drill_claim(take boolean, force boolean default false) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not take then update public.clock_gate set drill_claim = null where true; return true; end if;
  update public.clock_gate set drill_claim = now() where force or drill_claim is null or drill_claim < now() - interval '170 seconds';
  return found;
end $$;
revoke all on function public.save_drills(jsonb, date), public.drill_claim(boolean, boolean) from public, anon, authenticated;
grant execute on function public.save_drills(jsonb, date), public.drill_claim(boolean, boolean) to service_role;
do $m$ declare d text := pg_get_functiondef('public.clock_due(boolean)'::regprocedure); a text := 'then return ''daily''; end if;';
begin
  if position('drills' in d) > 0 then return; end if;
  if position(a in d) = 0 then raise exception 'clock_due has changed'; end if;
  execute replace(d, a, a || '
  if exists (select 1 from public.golfers g where not g.retired and g.drilled < (now() at time zone ''America/New_York'')::date - 1)
    and not exists (select 1 from public.clock_gate c where c.drill_claim > now() - interval ''170 seconds'') then return ''drills''; end if;');
end $m$;
