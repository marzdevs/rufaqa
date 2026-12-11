-- Demo circle: log today's reading for Huda, Aisha and Sara, so the calendar and "This week" agree with
-- Circle home, which says "3 friends read today" (demo_keep_alive keeps their spots moving all day).
-- demo_calendar() fills days only up to yesterday; this adds today. Amounts are fixed and match where
-- each one is: Huda loops 67:5 to 67:11, Sara stopped at 78:30, Aisha at 80:12.
-- Only touches the demo circle (invite code DEMO). Run once in Supabase > SQL Editor.

create or replace function demo_today() returns void
language plpgsql security definer set search_path = public as $$
declare
  demo uuid;
  today date := (now() at time zone 'America/New_York')::date;  -- same clock as demo_calendar()
begin
  select id into demo from circles where invite_code = 'DEMO';
  if demo is null then return; end if;

  -- name, ayat, first/last absolute ayah id (67:1 = 5242, 78:1 = 5673), first/last verse key
  insert into reading_days (circle_id, user_id, day, ayat, first_id, last_id, first_key, last_key, updated_at)
  select demo, m.user_id, today, v.ayat, v.first_id, v.last_id, v.first_key, v.last_key, now()
  from circle_members m
  join (values
    ('Huda', 7, 5246, 5252, '67:5', '67:11'),
    ('Sara', 20, 5683, 5702, '78:11', '78:30'),
    ('Aisha', 29, 5742, 5770, '79:30', '80:12')
  ) as v(name, ayat, first_id, last_id, first_key, last_key) on v.name = m.display_name
  where m.circle_id = demo
    -- only the four seeded companions, not a visitor who typed the same name
    and m.user_id in (select user_id from circle_members where circle_id = demo order by joined_at limit 4)
  on conflict do nothing;  -- once a day; never overwrites
end;
$$;

-- Nobody can call it from the app; only the scheduler runs it.
revoke execute on function demo_today() from public, anon, authenticated;

select cron.schedule('demo-today', '*/10 * * * *', 'select demo_today()');
select demo_today(); -- run once now
