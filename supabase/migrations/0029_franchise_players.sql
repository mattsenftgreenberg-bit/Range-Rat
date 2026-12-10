-- A rival roster's franchise players: not for sale except for a huge offer, and sometimes not even then.
alter table public.golfers add column if not exists franchise boolean not null default false;
