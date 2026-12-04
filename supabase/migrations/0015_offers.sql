-- Offers between managers (people and the computer's rival rosters), and golfers given away.
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  golfer_id uuid not null references public.golfers(id) on delete cascade,
  from_mid uuid references public.managers(id) on delete cascade,   -- null: a rival roster (from_name)
  from_name text not null,
  to_mid uuid references public.managers(id) on delete cascade,     -- null: a rival roster or the tour (to_name)
  to_name text not null,
  amount bigint not null check (amount > 0),
  counter bigint,            -- a rival's counter-offer to a person, or a person's counter to a rival
  status text not null default 'open',  -- open, countered, accepted, declined, withdrawn, expired, void
  respond_at timestamptz,    -- when a rival roster answers
  expires_at timestamptz not null,
  decided_at timestamptz,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists offers_from on public.offers(from_mid, created_at desc);
create index if not exists offers_to on public.offers(to_mid, created_at desc);
create index if not exists offers_golfer on public.offers(golfer_id) where status in ('open', 'countered');
create index if not exists offers_due on public.offers(respond_at) where status in ('open', 'countered');
alter table public.offers enable row level security;
drop policy if exists "Managers read their own offers" on public.offers;
create policy "Managers read their own offers" on public.offers for select to authenticated
  using ((select auth.uid()) = from_mid or (select auth.uid()) = to_mid);

-- A golfer changes hands for an agreed price. seller/buyer null means a rival roster (named).
-- Checks he still belongs to the seller, then moves the money and the golfer together.
create or replace function public.offer_transfer(gid uuid, seller uuid, seller_stable text, buyer uuid, buyer_stable text, price bigint)
returns boolean language plpgsql security definer set search_path = '' as $$
declare g public.golfers; bname text; sname text;
begin
  select * into g from public.golfers where id = gid for update;
  if g.id is null or g.retired or g.manager_id is distinct from seller then return false; end if;
  if seller is null and coalesce(g.stable, '') <> coalesce(seller_stable, '') then return false; end if;
  bname := coalesce((select name from public.managers where id = buyer), buyer_stable);
  sname := coalesce((select name from public.managers where id = seller), seller_stable, 'the tour');
  if buyer is not null then perform public.adjust_cash(buyer, -price, 'transfer', 'Signed ' || g.name, false, gid); end if;
  if seller is not null then perform public.adjust_cash(seller, price, 'transfer', 'Sold ' || g.name || ' to ' || bname, true, gid); end if;
  update public.golfers set manager_id = buyer, stable = bname, ask = null, listed_at = null, coach_id = null,
    enter_rule = 'all', orders = null, career = true, updated_at = now() where id = gid;
  update public.offers set status = 'void', decided_at = now() where golfer_id = gid and status in ('open', 'countered');
  return true;
end $$;
revoke execute on function public.offer_transfer(uuid, uuid, text, uuid, text, bigint) from public, anon, authenticated;

-- A manager gives a golfer (or a coach) to another manager, free.
create or replace function public.gift_golfer(gid uuid, giver uuid, taker uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare g public.golfers; tname text; gname text;
begin
  select * into g from public.golfers where id = gid for update;
  if g.id is null or g.manager_id is distinct from giver or giver = taker then return false; end if;
  select name into tname from public.managers where id = taker;
  select name into gname from public.managers where id = giver;
  if tname is null then return false; end if;
  insert into public.ledger(manager_id, amount, kind, note, golfer_id) values
    (giver, 0, 'transfer', 'Gave ' || g.name || ' to ' || tname, gid),
    (taker, 0, 'transfer', 'Received ' || g.name || ' from ' || coalesce(gname, 'another manager'), gid);
  if g.retired then
    update public.golfers set manager_id = taker, stable = tname, ask = null, listed_at = null, updated_at = now() where id = gid;
  else
    update public.golfers set manager_id = taker, stable = tname, ask = null, listed_at = null, coach_id = null,
      enter_rule = 'all', orders = null, career = true, updated_at = now() where id = gid;
  end if;
  update public.offers set status = 'void', decided_at = now() where golfer_id = gid and status in ('open', 'countered');
  return true;
end $$;
revoke execute on function public.gift_golfer(uuid, uuid, uuid) from public, anon, authenticated;

-- The books read the golfer from gift lines too.
create or replace function public.ledger_golfer(mid uuid, k text, n text) returns uuid
language plpgsql stable security definer set search_path = '' as $$
declare nm text; gid uuid;
begin
  nm := case
    when k = 'lesson' then substring(n from 'lesson for (.*)$')
    when k in ('coaching', 'prize', 'bonus', 'nil', 'gear') and position(': ' in n) > 0 then split_part(n, ': ', 1)
    when k = 'recruit' then substring(n from '^Signing fee: (.*)$')
    when k = 'entry' then substring(n from '\(([^)]*)\)$')
    when k = 'transfer' then coalesce(substring(n from '^Signed (.*)$'), substring(n from '^Hired coach (.*)$'), substring(n from '^Sold coach (.*)$'),
      substring(n from '^Quick sale: (.+?) to '), substring(n from '^Sold (.+?) to '), substring(n from '^Gave (.+?) to '),
      substring(n from '^Received (.+?) from '), substring(n from '^Sold (.*)$'))
    else null end;
  if nm is null or nm in ('new team', 'team') then return null; end if;
  select id into gid from public.golfers where name = nm order by (manager_id is not distinct from mid) desc, updated_at desc limit 1;
  return gid;
end $$;
revoke execute on function public.ledger_golfer(uuid, text, text) from public, anon, authenticated;
