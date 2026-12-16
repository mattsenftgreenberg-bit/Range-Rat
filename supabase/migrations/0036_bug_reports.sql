-- Problem reports from players. Written only by the game server (rate-limited), read by the admin
-- page through the server and by the twice-daily scheduled check. Players can't read anyone's reports.
create table if not exists public.bug_reports (
  id bigint generated always as identity primary key,
  manager_id uuid references public.managers(id) on delete set null,
  manager_name text,
  created_at timestamptz not null default now(),
  body text not null,
  page text,
  device text,
  app_v text,
  errors jsonb not null default '[]'::jsonb,
  status text not null default 'new',   -- new, fixed, flagged, wontfix, duplicate
  resolution text,
  handled_at timestamptz
);
create index if not exists bug_reports_status on public.bug_reports (status, created_at);
alter table public.bug_reports enable row level security;
revoke all on public.bug_reports from anon, authenticated;
