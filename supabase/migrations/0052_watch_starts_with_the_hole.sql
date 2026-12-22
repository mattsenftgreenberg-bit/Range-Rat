-- Watching live: a hole's shots are handed over ten seconds before the hole starts on the clock (the page holds them until
-- the start), so the 3D plays the hole while it's "being played" and the score goes up when it's over. The leaderboard
-- (event_board) still shows a hole only once its time is up.
create or replace function public.event_watch(eid uuid, gid uuid) returns jsonb
language plpgsql stable security definer set search_path to '' as $function$
declare e public.events; upto int; res jsonb;
begin
  select * into e from public.events where id = eid;
  if not found then return '[]'::jsonb; end if;
  upto := case when e.status = 'final' then 72 else floor((extract(epoch from (now() - e.starts_at)) + 10) / 60.0 / e.round_min * 18)::int + 1 end;
  if e.status <> 'final' and now() < e.starts_at - interval '10 seconds' then upto := 0; end if;
  select coalesce(jsonb_agg(jsonb_build_object('round', s.round, 'hole', s.hole, 'shots', s.shots, 'mood', s.mood, 'run', s.run) order by s.round, s.hole), '[]'::jsonb)
    into res from public.event_shots s
  where s.event_id = eid and s.golfer_id = gid and s.round * 18 + s.hole < upto;
  return res;
end $function$;
