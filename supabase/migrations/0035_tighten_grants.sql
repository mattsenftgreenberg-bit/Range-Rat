-- Defence in depth: signed-in players only ever read these tables (the game server writes them),
-- so take away the write grants they never had a policy for.
revoke insert, update, delete on public.offers, public.recaps, public.train_log from authenticated;
