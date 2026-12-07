-- Phone and desktop alerts: one row per device a manager turned alerts on for, with what they want to hear about.
create table if not exists public.push_subs (
  endpoint text primary key,
  manager_id uuid not null references public.managers(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  prefs jsonb not null default '{"offers": true, "watch": true, "results": false, "announce": true}'::jsonb,
  created_at timestamptz not null default now(),
  last_ok timestamptz
);
create index if not exists push_subs_mgr on public.push_subs(manager_id);
alter table public.push_subs enable row level security;
create policy "Managers read their devices" on public.push_subs for select to authenticated using ((select auth.uid()) = manager_id);
create policy "Managers add their devices" on public.push_subs for insert to authenticated with check ((select auth.uid()) = manager_id);
create policy "Managers update their devices" on public.push_subs for update to authenticated using ((select auth.uid()) = manager_id) with check ((select auth.uid()) = manager_id);
create policy "Managers remove their devices" on public.push_subs for delete to authenticated using ((select auth.uid()) = manager_id);
grant select, insert, update, delete on public.push_subs to authenticated;
