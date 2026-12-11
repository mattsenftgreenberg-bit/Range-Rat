-- Terms of Use: which version each manager accepted, and when.
alter table public.managers add column if not exists terms_v text, add column if not exists terms_at timestamptz;
