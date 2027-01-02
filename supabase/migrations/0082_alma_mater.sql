-- Every golfer past college age went to one of the schools. Pros, seniors and coaches who came into the game older had none: they get one here, and the trigger
-- gives one to anybody who turns up that way later. It's for show (his page); only golfers on the Collegiate Tour play for a school.
create or replace function public.golfer_school() returns trigger language plpgsql set search_path to '' as $$
begin
  if new.college is null and new.yr >= 8 then
    select c.name into new.college from public.colleges c order by md5(new.id::text || c.name) limit 1;
  end if;
  return new;
end $$;
revoke all on function public.golfer_school() from public, anon, authenticated;
drop trigger if exists golfers_school on public.golfers;
create trigger golfers_school before insert or update of yr, college on public.golfers for each row execute function public.golfer_school();
-- Matthew's choice: he'd already bought him the shirt
update public.golfers set college = 'Tennessee' where id = '9175d417-ac6a-4e07-8c61-d98f8ca7715d' and college is null;
update public.golfers set college = null where yr >= 8 and college is null; -- the trigger fills them in
