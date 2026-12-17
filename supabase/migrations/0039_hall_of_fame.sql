-- Hall of Fame: a retired golfer who reached any of the published bars is inducted (once) by the hourly records job.
alter table public.golfers add column if not exists hof jsonb;   -- { at, season, why: [...] }
