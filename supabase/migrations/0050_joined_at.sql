-- When each golfer or coach came to the roster he's on (signed, bought, sent or, for a coach, retired there), so a roster can list the newest first.
alter table public.golfers add column if not exists joined_at timestamptz;
create or replace function public.golfer_joined() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.manager_id is not null and (tg_op = 'INSERT' or new.manager_id is distinct from old.manager_id or (new.retired and not old.retired)) then new.joined_at := now(); end if;
  return new;
end $$;
revoke execute on function public.golfer_joined() from public, anon, authenticated;
-- the past, from each manager's books; a golfer who retired with him joined the coaches when the season he last played in ended
with b as (
  select golfer_id, manager_id, max(at) at from public.ledger where golfer_id is not null and kind in ('transfer', 'recruit') and note !~* '^(sold|gave|quick sale)' group by 1, 2
), r as (
  select id, max((s->>'gs')::int) gs from public.golfers g, jsonb_array_elements(coalesce(g.seasons, '[]')) s where g.manager_id is not null and g.retired group by 1
)
update public.golfers g set joined_at = greatest(coalesce(b.at, g.created_at),
    case when r.gs is not null then (select w.season_start from public.world w limit 1)::timestamptz - make_interval(days => 7 * ((select w.season from public.world w limit 1) - r.gs - 1)) end)
from public.golfers x left join b on b.golfer_id = x.id and b.manager_id = x.manager_id left join r on r.id = x.id
where x.id = g.id and g.manager_id is not null and g.joined_at is null;
drop trigger if exists golfers_joined on public.golfers;
create trigger golfers_joined before insert or update of manager_id, retired on public.golfers for each row execute function public.golfer_joined();
