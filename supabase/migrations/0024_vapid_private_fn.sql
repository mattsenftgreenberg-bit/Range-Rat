-- The web push signing key (private half) lives in Vault as 'vapid_private' (created directly, never committed);
-- only the server (service role) can read it through this function.
create or replace function public.vapid_private() returns text language sql stable security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'vapid_private' limit 1;
$$;
revoke execute on function public.vapid_private() from public, anon, authenticated;
grant execute on function public.vapid_private() to service_role;
