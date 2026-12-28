-- Stamina is off online, but a new golfer still started with 10 points of tiredness (gone at midnight, worth about 0.7 of a skill point). He starts fresh.
alter table public.golfers alter column fatigue set default 0;
update public.golfers set fatigue = 0 where fatigue > 0 and not retired;
