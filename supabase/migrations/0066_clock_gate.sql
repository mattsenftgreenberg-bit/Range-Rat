-- Fewer server calls (the free plan allows 500,000 a month and the clock alone made about 640,000): the timers still tick every 5 and 20 seconds, but in the
-- database, where that's free, and the clock function is called only when it has something to do. clock_due holds the same tests as simNext, lockDue,
-- finalizeDue, offersTick, recordsTick, dailyIfDue and fillCoachRatings in functions/clock; everything else there (new quick events, the hourly market, recaps)
-- can wait for the call that's made every 5 minutes regardless. If a test ever fails, the clock is called as before.
create index if not exists events_unfinished on public.events (status, starts_at) where status <> 'final';
create table if not exists public.clock_gate (id int primary key default 1 check (id = 1), last_main timestamptz not null default 'epoch');
alter table public.clock_gate enable row level security;
revoke all on public.clock_gate from public, anon, authenticated;
insert into public.clock_gate default values on conflict do nothing;

create or replace function public.clock_due(sim boolean) returns text
language plpgsql stable security definer set search_path = '' as $$
declare w public.world; dl numeric;
begin
  if sim then
    return case when exists (select 1 from public.events e where e.status = 'locked' and e.tour not like 'mp:%' and e.tour not like 'tm:%'
      and coalesce(e.rounds_done, 0) < coalesce(e.rounds, 4) and (e.sim_claim is null or e.sim_claim < now() - interval '90 seconds')) then 'round' end;
  end if;
  if (select last_main from public.clock_gate) < now() - interval '285 seconds' then return 'regular'; end if;
  select coalesce((select (value #>> '{}')::numeric from public.settings where key = 'deadline_min'), 5) into dl;
  if exists (select 1 from public.events e where e.status = 'open' and e.starts_at <= now() + dl * interval '1 minute') then return 'lock'; end if;
  if exists (select 1 from public.events e where e.status = 'locked' and e.starts_at <= now() and case when e.tour like 'mp:%' or e.tour like 'tm:%'
      then e.starts_at + (e.meta -> 'mp' ->> 'end')::numeric * interval '1 second' <= now()
      else coalesce(e.rounds_done, 0) >= coalesce(e.rounds, 4) and e.starts_at + (public.reg_secs(e) + coalesce((e.meta -> 'playoff' ->> 'end')::numeric, 0)) * interval '1 second' <= now() end) then return 'final'; end if;
  if exists (select 1 from public.offers o where o.status in ('open', 'countered') and (o.expires_at < now() or o.respond_at <= now())) then return 'offer'; end if;
  select * into w from public.world limit 1;
  if w.last_daily is null or w.last_daily::text <> (now() at time zone 'America/New_York')::date::text then return 'daily'; end if;
  if exists (select 1 from public.records_raw r where r.id = 1 and r.at is distinct from (w.meta ->> 'records_raw')::timestamptz) then return 'records'; end if;
  if exists (select 1 from public.golfers g where g.retired and jsonb_typeof(g.cr) = 'object' and g.cr -> 'o' is null) then return 'coach'; end if;
  return null;
end $$;

create or replace function public.clock_tick(sim boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare why text;
begin
  begin why := public.clock_due(sim); exception when others then why := 'check failed: ' || sqlerrm; end;
  if why is null then return null; end if;
  if not sim then update public.clock_gate set last_main = now(); end if;
  perform net.http_post(url := 'https://mqqshohxbwzrgtonresb.supabase.co/functions/v1/clock',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-clock-secret', public.clock_secret()),
    body := case when sim then '{"sim": true}'::jsonb else '{}'::jsonb end, timeout_milliseconds := 20000);
  return why;
end $$;
revoke all on function public.clock_due(boolean) from public, anon, authenticated;
revoke all on function public.clock_tick(boolean) from public, anon, authenticated;
select cron.schedule('range-rat-clock', '20 seconds', 'select public.clock_tick(false)');
select cron.schedule('range-rat-rounds', '5 seconds', 'select public.clock_tick(true)');
