-- Which of a manager's own golfers' skills have nothing left to gain (m, within half a point of the hidden ceiling) or very little (n, within two).
-- Only the skill names come back, never the ceilings, and only for his own golfers. The numbers match MAXED and NEAR in _shared/common.ts.
create or replace function public.my_maxed() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(id, jsonb_build_object('m', m, 'n', n)), '{}'::jsonb) from (
    select g.id, coalesce(jsonb_agg(k.key) filter (where r.left_ < 0.5), '[]'::jsonb) m, coalesce(jsonb_agg(k.key) filter (where r.left_ >= 0.5 and r.left_ < 2), '[]'::jsonb) n
    from public.golfers g join public.golfer_secrets s on s.golfer_id = g.id, jsonb_each_text(g.sk) k, lateral (select (s.ce ->> k.key)::numeric - k.value::numeric left_) r
    where g.manager_id = (select auth.uid()) and not g.retired and r.left_ < 2 group by g.id) x
$$;
revoke all on function public.my_maxed() from public, anon;
grant execute on function public.my_maxed() to authenticated;
