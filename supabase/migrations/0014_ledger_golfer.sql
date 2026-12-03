-- Every money line can now say which golfer it was for, and (for lessons and gear) which area.
-- Feeds the per-golfer profit and loss page.
alter table public.ledger add column if not exists golfer_id uuid, add column if not exists area text;
create index if not exists ledger_mgr_golfer on public.ledger(manager_id, golfer_id);

-- Which golfer a ledger line is about, read from its note (the notes have always named him).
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
      substring(n from '^Quick sale: (.+?) to '), substring(n from '^Sold (.+?) to '), substring(n from '^Sold (.*)$'))
    else null end;
  if nm is null or nm in ('new team', 'team') then return null; end if;
  select id into gid from public.golfers where name = nm order by (manager_id is not distinct from mid) desc, updated_at desc limit 1;
  return gid;
end $$;
revoke execute on function public.ledger_golfer(uuid, text, text) from public, anon, authenticated;

create or replace function public.ledger_fill() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.golfer_id is null then new.golfer_id := public.ledger_golfer(new.manager_id, new.kind, new.note); end if;
  return new;
end $$;
revoke execute on function public.ledger_fill() from public, anon, authenticated;
drop trigger if exists ledger_fill on public.ledger;
create trigger ledger_fill before insert on public.ledger for each row execute function public.ledger_fill();

-- adjust_cash takes the golfer and area too (both optional, so every existing call still works).
drop function if exists public.adjust_cash(uuid, bigint, text, text, boolean);
create or replace function public.adjust_cash(mid uuid, amt bigint, kind text, note text default null, allow_negative boolean default true, gid uuid default null, area text default null)
returns bigint language plpgsql security definer set search_path = '' as $$
declare c bigint;
begin
  update public.managers set cash = cash + amt where id = mid and (allow_negative or cash + amt >= 0) returning cash into c;
  if c is null then raise exception 'insufficient_funds'; end if;
  insert into public.ledger(manager_id, amount, kind, note, golfer_id, area) values (mid, amt, kind, note, gid, area);
  return c;
end $$;
revoke execute on function public.adjust_cash(uuid, bigint, text, text, boolean, uuid, text) from public, anon, authenticated;

create or replace function public.transfer_golfer(gid uuid, buyer uuid, price bigint) returns boolean
language plpgsql security definer set search_path = '' as $$
declare g public.golfers; bname text;
begin
  select * into g from public.golfers where id = gid for update;
  if g.ask is null or g.ask <> price or g.manager_id = buyer or g.retired then return false; end if;
  select name into bname from public.managers where id = buyer;
  perform public.adjust_cash(buyer, -price, 'transfer', 'Signed ' || g.name, false, gid);
  if g.manager_id is not null then perform public.adjust_cash(g.manager_id, price, 'transfer', 'Sold ' || g.name, true, gid); end if;
  update public.golfers set manager_id = buyer, stable = bname, ask = null, listed_at = null, coach_id = null, enter_rule = 'all', orders = null, career = true, updated_at = now() where id = gid;
  return true;
end $$;
revoke execute on function public.transfer_golfer(uuid, uuid, bigint) from public, anon, authenticated;

create or replace function public.transfer_coach(gid uuid, buyer uuid, price bigint) returns boolean
language plpgsql security definer set search_path = '' as $$
declare g public.golfers; bname text;
begin
  select * into g from public.golfers where id = gid for update;
  if g.ask is null or g.ask <> price or g.manager_id = buyer or not g.retired or g.cr is null then return false; end if;
  select name into bname from public.managers where id = buyer;
  perform public.adjust_cash(buyer, -price, 'transfer', 'Hired coach ' || g.name, false, gid);
  if g.manager_id is not null then perform public.adjust_cash(g.manager_id, price, 'transfer', 'Sold coach ' || g.name, true, gid); end if;
  update public.golfers set manager_id = buyer, stable = bname, ask = null, listed_at = null where id = gid;
  return true;
end $$;
revoke execute on function public.transfer_coach(uuid, uuid, bigint) from public, anon, authenticated;

-- Fill in the past: golfers from the notes, caddies from the gear notes,
-- and automatic entry fees (whose notes never named him) from the entry made right after.
update public.ledger set golfer_id = public.ledger_golfer(manager_id, kind, note) where golfer_id is null;
update public.ledger set area = 'x' where kind = 'gear' and area is null and note like '%caddy';
update public.ledger l set golfer_id = (
  select e.golfer_id from public.entries e join public.events v on v.id = e.event_id
  where e.manager_id = l.manager_id and e.fee = -l.amount and 'Entry: ' || v.name = l.note
    and e.created_at >= l.at - interval '2 seconds' and e.created_at < l.at + interval '30 seconds'
  order by e.created_at limit 1)
where l.kind = 'entry' and l.golfer_id is null;
