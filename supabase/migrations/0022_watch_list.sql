-- A manager's watch list: golfers they've starred to keep an eye on.
create table if not exists public.watch (
  manager_id uuid not null references public.managers(id) on delete cascade,
  golfer_id uuid not null references public.golfers(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (manager_id, golfer_id)
);
create index if not exists watch_golfer on public.watch(golfer_id);
alter table public.watch enable row level security;
create policy "Managers read their watch list" on public.watch for select to authenticated using ((select auth.uid()) = manager_id);
create policy "Managers add to their watch list" on public.watch for insert to authenticated with check ((select auth.uid()) = manager_id);
create policy "Managers remove from their watch list" on public.watch for delete to authenticated using ((select auth.uid()) = manager_id);
grant select, insert, delete on public.watch to authenticated;
