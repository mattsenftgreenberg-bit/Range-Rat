-- The nightly cleanup had been failing since mid December: it did everything in one go and hit the 8-second limit on the clock's requests, so the backlog grew
-- and the database passed the free plan's 500 MB. Now it works in batches and pg_cron runs it every hour, without that limit. The clock's nightly call still
-- works and does one small batch. What it removes hasn't changed: replays of events over 3 days old, computer golfers' rows in Quick-Fires over 3 days old,
-- the scheduler's log over a day old, and feats below the best 40 of a kind on a tour.
drop function if exists public.prune_history();
create or replace function public.prune_history(lim int default 1500) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a int; b int; c int; d int;
begin
  delete from public.event_shots s where s.ctid = any (array(
    select x.ctid from public.events e join public.event_shots x on x.event_id = e.id
     where e.status = 'final' and e.starts_at < now() - interval '3 days' limit lim));
  get diagnostics a = row_count;
  delete from public.event_players p where p.ctid = any (array(
    select x.ctid from public.events e join public.event_players x on x.event_id = e.id
     where e.status = 'final' and e.tour like 'qf:%' and e.starts_at < now() - interval '3 days' and not x.managed limit lim));
  get diagnostics b = row_count;
  delete from cron.job_run_details where runid in (select runid from cron.job_run_details where end_time < now() - interval '1 day' order by runid limit lim);
  get diagnostics c = row_count;
  delete from public.feats f where f.id in (
    select id from (select id, row_number() over (partition by kind, tour order by v desc, at) rn from public.feats) z where rn > 40);
  get diagnostics d = row_count;
  return jsonb_build_object('shots', a, 'players', b, 'cron', c, 'feats', d);
end $$;
revoke all on function public.prune_history(int) from public, anon, authenticated;
grant execute on function public.prune_history(int) to service_role;
select cron.schedule('prune-history', '17 * * * *', 'select public.prune_history(6000)');
