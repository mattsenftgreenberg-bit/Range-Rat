-- Security review, Dec 9 2026.

-- 1. Withdrawing from an event, done in one locked step so two taps at once can't refund the fee twice.
--    For Team Match Play the remaining golfers re-pair in entry order and the refund is whatever is no
--    longer needed (one fee per team). Returns the amount refunded.
create or replace function public.withdraw_entry(eid uuid, gid uuid, mid uuid, unit bigint, ts int, team boolean, note text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare r public.entries; n int; paid bigint; back bigint := 0; i int := 0; x record;
begin
  perform 1 from public.entries where event_id = eid and manager_id = mid for update;
  select * into r from public.entries where event_id = eid and golfer_id = gid;
  if r.event_id is null then
    insert into public.entries(event_id, golfer_id, manager_id, status, fee) values (eid, gid, mid, 'out', 0) on conflict do nothing;
    return 0;
  end if;
  if r.manager_id <> mid then return 0; end if;
  if r.status <> 'in' then return 0; end if;
  if not team then
    update public.entries set status = 'out', fee = 0 where event_id = eid and golfer_id = gid;
    if r.fee > 0 then perform public.adjust_cash(mid, r.fee, 'refund', note, true, gid); end if;
    return r.fee;
  end if;
  select count(*), coalesce(sum(fee), 0) into n, paid from public.entries where event_id = eid and manager_id = mid and status = 'in';
  back := paid - ceil((n - 1)::numeric / greatest(ts, 1))::bigint * unit;
  update public.entries set status = 'out', fee = 0 where event_id = eid and golfer_id = gid;
  for x in select golfer_id from public.entries where event_id = eid and manager_id = mid and status = 'in' order by created_at loop
    update public.entries set fee = case when i % greatest(ts, 1) = 0 then unit else 0 end where event_id = eid and golfer_id = x.golfer_id;
    i := i + 1;
  end loop;
  if back > 0 then perform public.adjust_cash(mid, back, 'refund', note, true, null); end if;
  return greatest(back, 0);
end $$;
revoke all on function public.withdraw_entry(uuid, uuid, uuid, bigint, int, boolean, text) from public, anon, authenticated;
grant execute on function public.withdraw_entry(uuid, uuid, uuid, bigint, int, boolean, text) to service_role;

-- 2. Phone-alert sign-ups may only point at the real push services (Apple, Google, Mozilla, Microsoft),
--    so nobody can make the game server send requests to a site of their choosing.
alter table public.push_subs add constraint push_subs_endpoint_ok check (
  endpoint ~ '^https://([a-z0-9-]+\.)*(push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)/'
  and length(endpoint) < 1000);

-- 3. Players' access is through the rules (row level security) only; drop table rights nobody uses.
revoke truncate, trigger, references on all tables in schema public from anon, authenticated;
revoke all on public.offers, public.push_subs, public.recaps, public.train_log, public.watch from anon;
alter default privileges in schema public revoke truncate, trigger, references on tables from anon, authenticated;
