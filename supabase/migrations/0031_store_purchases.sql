-- The store: real-money purchases of game cash and club packs (paid through Stripe Checkout).
-- One row per checkout; the Stripe webhook marks it paid and grants it once.
create table if not exists public.purchases (
  id text primary key,                 -- Stripe Checkout session id
  manager_id uuid not null references public.managers(id) on delete cascade,
  product text not null,
  golfer_id uuid,
  area text,
  cents int not null,
  amt bigint not null default 0,
  status text not null default 'open', -- open, paid, expired
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists purchases_manager on public.purchases (manager_id, created_at desc);
alter table public.purchases enable row level security;
create policy "purchases: read own" on public.purchases for select to authenticated using (manager_id = (select auth.uid()));
revoke all on public.purchases from anon, authenticated;
grant select on public.purchases to authenticated;
