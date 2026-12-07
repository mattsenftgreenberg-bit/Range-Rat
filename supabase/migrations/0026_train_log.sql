-- Every range session and lesson: what was worked on, with whom, and how much each skill moved.
create table if not exists public.train_log (
  id bigserial primary key,
  manager_id uuid not null references public.managers(id) on delete cascade,
  golfer_id uuid not null references public.golfers(id) on delete cascade,
  at timestamptz not null default now(),
  what text not null,
  coach text,
  mult real,
  auto boolean not null default false,
  gains jsonb not null default '{}'::jsonb
);
create index if not exists train_log_golfer_at on public.train_log (golfer_id, at desc);
create index if not exists train_log_manager on public.train_log (manager_id);
alter table public.train_log enable row level security;
create policy "train_log: read own" on public.train_log for select to authenticated using (manager_id = (select auth.uid()));
grant select on public.train_log to authenticated;
