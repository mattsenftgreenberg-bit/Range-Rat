-- Guest accounts (Supabase anonymous sign-ins). A guest plays normally but can't trade with other
-- managers or use the store until they save the account with an email. Untouched guest accounts
-- are removed after 14 days by the nightly clock.
alter table public.managers add column if not exists guest boolean not null default false;

create or replace function public.prune_guests() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r record; n int := 0; dg int := 0; rg int := 0; c int;
begin
  for r in
    select u.id, u.created_at from auth.users u
     where u.is_anonymous
       and greatest(u.created_at, coalesce(u.last_sign_in_at, u.created_at),
                    coalesce((select max(coalesce(s.refreshed_at, s.updated_at, s.created_at)) from auth.sessions s where s.user_id = u.id), u.created_at))
           < now() - interval '14 days'
  loop
    -- golfers the guest recruited go with the account; anyone they bought goes back to the tour
    delete from public.golfers g where g.manager_id = r.id and g.created_at >= r.created_at;
    get diagnostics c = row_count; dg := dg + c;
    update public.golfers g set manager_id = null, ask = null, listed_at = null, coach_id = null where g.manager_id = r.id;
    get diagnostics c = row_count; rg := rg + c;
    delete from auth.users where id = r.id;
    n := n + 1;
  end loop;
  return jsonb_build_object('guests', n, 'golfers_removed', dg, 'golfers_released', rg);
end $$;
revoke all on function public.prune_guests() from public, anon, authenticated;
grant execute on function public.prune_guests() to service_role;
