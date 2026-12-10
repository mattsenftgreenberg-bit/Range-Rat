-- Rival rosters act more like real managers: they haggle over several rounds and remember each manager.
alter table public.offers add column if not exists rounds int not null default 0;

-- how each rival roster feels about each manager: deals done, offers turned down, lowballs
create table if not exists public.rival_rel (
  manager_id uuid not null references public.managers(id) on delete cascade,
  rival text not null,
  mood real not null default 0,
  deals int not null default 0,
  declined int not null default 0,
  lowballs int not null default 0,
  cooldown_until timestamptz,
  updated_at timestamptz not null default now(),
  primary key (manager_id, rival)
);
alter table public.rival_rel enable row level security;
create policy "rival_rel: read own" on public.rival_rel for select to authenticated using (manager_id = (select auth.uid()));
revoke all on public.rival_rel from anon, authenticated;
grant select on public.rival_rel to authenticated;
