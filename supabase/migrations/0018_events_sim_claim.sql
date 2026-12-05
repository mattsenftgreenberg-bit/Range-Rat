-- A round being played is claimed, so the round runner and the main clock never play the same round twice.
alter table public.events add column if not exists sim_claim timestamptz;
-- Round runner: a second schedule calls the clock with {"sim": true} every 5 seconds; each call plays one round.
-- select cron.schedule('range-rat-rounds', '5 seconds', $$ select net.http_post(url := '<project>/functions/v1/clock',
--   headers := jsonb_build_object('Content-Type', 'application/json', 'x-clock-secret', public.clock_secret()),
--   body := '{"sim": true}'::jsonb, timeout_milliseconds := 20000) $$);
