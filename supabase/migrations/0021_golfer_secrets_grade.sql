-- The scouts' letter grades for a golfer, decided once (a signed junior keeps the grades shown before signing).
alter table public.golfer_secrets add column if not exists grade jsonb;
