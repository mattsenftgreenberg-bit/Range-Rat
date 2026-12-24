-- The record books are worked out again a minute or so after a tour event finishes (and hourly otherwise), and rounds on every course count.
alter table public.events add column if not exists final_at timestamptz;
create or replace function public.events_final() returns trigger language plpgsql set search_path to '' as $function$
begin if new.status = 'final' and old.status is distinct from 'final' then new.final_at := now(); end if; return new; end $function$;
revoke execute on function public.events_final() from public, anon, authenticated;
drop trigger if exists events_final on public.events;
create trigger events_final before update of status on public.events for each row execute function public.events_final();
create index if not exists events_final_at on public.events (final_at) where tour not like '%:%';

-- par of every course, in the order of COURSES in js/core.js; add to it when a course is added
create or replace function public.refresh_records_raw() returns void
language sql security definer set search_path to '' as $function$
  insert into public.records_raw (id, data, at) values (1, public.records_data(array[72, 72, 70, 72, 54, 70, 72, 72, 72]), now())
  on conflict (id) do update set data = excluded.data, at = excluded.at;
$function$;
-- every minute: due when a tour event has been final for 45 seconds (its prizes and feats are in by then) and isn't in the books yet, or after an hour
create or replace function public.records_if_due() returns void
language plpgsql security definer set search_path to '' as $function$
declare last timestamptz;
begin
  select at into last from public.records_raw where id = 1;
  if last is null or last < now() - interval '1 hour' or exists (select 1 from public.events where tour not like '%:%' and final_at > last - interval '45 seconds' and final_at < now() - interval '45 seconds') then
    perform public.refresh_records_raw();
  end if;
end $function$;
revoke execute on function public.refresh_records_raw() from public, anon, authenticated;
revoke execute on function public.records_if_due() from public, anon, authenticated;
select cron.unschedule('records-raw');
select cron.schedule('records-raw', '* * * * *', 'select public.records_if_due()');
