-- Keep the database small: every night drop what nobody looks at any more.
-- Shot-by-shot replays of events finished more than 3 days ago, computer regulars' rows in
-- Quick-Fire events older than 3 days (managers' golfers keep theirs), and the scheduler's run log.
create or replace function public.prune_history() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare a int; b int; c int;
begin
  delete from public.event_shots s using public.events e
   where e.id = s.event_id and e.status = 'final' and e.starts_at < now() - interval '3 days';
  get diagnostics a = row_count;
  delete from public.event_players p using public.events e
   where e.id = p.event_id and e.status = 'final' and e.tour like 'qf:%' and e.starts_at < now() - interval '3 days' and not p.managed;
  get diagnostics b = row_count;
  delete from cron.job_run_details where end_time < now() - interval '1 day';
  get diagnostics c = row_count;
  return jsonb_build_object('shots', a, 'players', b, 'cron', c);
end $$;
revoke all on function public.prune_history() from public, anon, authenticated;
grant execute on function public.prune_history() to service_role;
