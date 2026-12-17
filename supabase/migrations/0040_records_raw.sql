-- The heavy records query (every round of every tour event) can run past the API's statement timeout,
-- so the database works it out itself each hour (pg_cron) and the clock just reads the result.
-- The array is each course's par, in course order (from the engine's COURSES); update it if courses change.
create table if not exists public.records_raw (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  at timestamptz not null default now()
);
alter table public.records_raw enable row level security;
revoke all on public.records_raw from anon, authenticated;

create or replace function public.refresh_records_raw() returns void
language sql security definer set search_path = '' as $$
  insert into public.records_raw (id, data, at) values (1, public.records_data(array[72, 72, 70]), now())
  on conflict (id) do update set data = excluded.data, at = excluded.at;
$$;
revoke all on function public.refresh_records_raw() from public, anon, authenticated;

select cron.schedule('records-raw', '52 * * * *', 'select public.refresh_records_raw()');
select public.refresh_records_raw();
