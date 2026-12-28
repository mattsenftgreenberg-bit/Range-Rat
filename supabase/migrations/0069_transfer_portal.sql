-- College transfer portal: how many times a golfer has changed schools ({n: moves made, s: season he last went in, log: [{s,from,to,nil}]}).
-- While he's in the portal, golfers.offers holds the bids, marked tp ({tp,at,end,next,bids,list}).
alter table public.golfers add column if not exists xfer jsonb;
