-- A golfer's market value, worked out by the clock from his level, room to grow, age and gear. Everyone can read it.
alter table public.golfers add column if not exists val bigint;
create or replace function public.set_vals(rows jsonb) returns integer
language sql security definer set search_path = '' as $$
  with r as (select (x->>'id')::uuid id, (x->>'val')::bigint val from jsonb_array_elements(rows) x),
  u as (update public.golfers g set val = r.val from r where g.id = r.id and g.val is distinct from r.val returning 1)
  select count(*)::int from u;
$$;
revoke execute on function public.set_vals(jsonb) from public, anon, authenticated;
