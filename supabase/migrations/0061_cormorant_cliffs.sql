-- the record books need every course's par, in COURSES order: Cormorant Cliffs (9) added
create or replace function public.refresh_records_raw()
 returns void language sql security definer set search_path to '' as $$
  insert into public.records_raw (id, data, at) values (1, public.records_data(array[72, 72, 70, 72, 54, 70, 72, 72, 72, 72]), now())
  on conflict (id) do update set data = excluded.data, at = excluded.at;
$$;
