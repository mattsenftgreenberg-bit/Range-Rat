-- Scouting: three free trips per junior signed, then packs of three at a rising price. scout_packs = packs bought for the junior being looked for now;
-- scout_owed = he sent a junior away, so the next search starts without free trips (or sending juniors off would be a way to scout for nothing).
alter table public.managers add column if not exists scout_packs int not null default 0, add column if not exists scout_owed boolean not null default false;
grant select (scout_packs, scout_owed) on public.managers to authenticated;
-- A junior sent to another manager waits here until that manager says yes. One at a time per golfer; two days to answer.
create table if not exists public.golfer_sends (
  golfer_id uuid primary key references public.golfers(id) on delete cascade,
  from_mid uuid not null references public.managers(id) on delete cascade, from_name text not null,
  to_mid uuid not null references public.managers(id) on delete cascade, to_name text not null,
  created_at timestamptz not null default now(), expires_at timestamptz not null default now() + interval '48 hours'
);
create index if not exists golfer_sends_from on public.golfer_sends(from_mid);
create index if not exists golfer_sends_to on public.golfer_sends(to_mid);
alter table public.golfer_sends enable row level security;
revoke all on public.golfer_sends from public, anon, authenticated;
grant select on public.golfer_sends to authenticated;
grant all on public.golfer_sends to service_role;
drop policy if exists "Managers read their own sends" on public.golfer_sends;
create policy "Managers read their own sends" on public.golfer_sends for select to authenticated using ((select auth.uid()) = from_mid or (select auth.uid()) = to_mid);
