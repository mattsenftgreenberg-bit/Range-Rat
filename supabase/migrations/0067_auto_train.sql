-- Auto train for the whole roster, set from the Roster page: managers.auto_orders is given to every golfer he has (the server's ordersAll), and to anyone who joins later.
alter table public.managers add column if not exists auto_orders jsonb;
grant select (auto_orders) on public.managers to authenticated;
create or replace function public.golfer_joined() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.manager_id is not null and (tg_op = 'INSERT' or new.manager_id is distinct from old.manager_id or (new.retired and not old.retired)) then new.joined_at := now(); end if;
  if new.manager_id is not null and not coalesce(new.retired, false) and (tg_op = 'INSERT' or new.manager_id is distinct from old.manager_id) then
    new.orders := coalesce((select m.auto_orders from public.managers m where m.id = new.manager_id), new.orders);
  end if;
  return new;
end $$;
revoke execute on function public.golfer_joined() from public, anon, authenticated;
