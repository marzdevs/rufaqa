-- Reading calendar: how many ayat each companion read on each day, so the circle can see a month at a glance.
-- One row per member per day. The reader logs each ayah you read in your circle's juz (log_reading below).
-- No totals or rankings anywhere: the calendar only shows who read on a day and how much.
-- Run once in Supabase > SQL Editor, BEFORE pushing the code that uses it.

create table if not exists reading_days (
  circle_id uuid not null,
  user_id uuid not null,
  day date not null,                 -- the reader's own local date
  ayat int not null default 1,       -- ayat read that day (each ayah counted once)
  first_id int not null,             -- absolute ayah ids (1..6236), to know the range read
  last_id int not null,
  first_key text not null,           -- e.g. 67:1
  last_key text not null,            -- e.g. 67:24
  updated_at timestamptz not null default now(),
  primary key (circle_id, user_id, day),
  -- Tied to membership: leaving or being removed from a circle deletes your days there too.
  foreign key (circle_id, user_id) references circle_members (circle_id, user_id) on delete cascade
);
alter table reading_days enable row level security;
grant select on reading_days to authenticated;
drop policy if exists "members read reading days" on reading_days;
create policy "members read reading days" on reading_days for select using (is_member(circle_id));
-- Nobody writes directly: logging only happens through log_reading().

-- Log one ayah read. d is the reader's local date (allowed within a day of the server's, for time zones).
create or replace function log_reading(c uuid, d date, vid int, vkey text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if not is_member(c) then raise exception 'Not a member of this circle'; end if;
  if d < current_date - 1 or d > current_date + 1 then raise exception 'That date is not today'; end if;
  if vid < 1 or vid > 6236 then raise exception 'Not an ayah'; end if;

  insert into reading_days (circle_id, user_id, day, ayat, first_id, last_id, first_key, last_key)
    values (c, auth.uid(), d, 1, vid, vid, left(vkey, 10), left(vkey, 10))
  on conflict (circle_id, user_id, day) do update set
    -- Count an ayah only the first time it's read that day (reading it again or going back doesn't add).
    ayat = reading_days.ayat + case when vid between reading_days.first_id and reading_days.last_id then 0 else 1 end,
    first_key = case when vid < reading_days.first_id then excluded.first_key else reading_days.first_key end,
    last_key = case when vid > reading_days.last_id then excluded.last_key else reading_days.last_key end,
    first_id = least(reading_days.first_id, vid),
    last_id = greatest(reading_days.last_id, vid),
    updated_at = now();
end;
$$;
revoke execute on function log_reading(uuid, date, int, text) from public, anon;
grant execute on function log_reading(uuid, date, int, text) to authenticated;

-- Demo circle: give the four seeded companions three weeks of reading history in Juz 29, so the calendar
-- isn't empty for judges. Amounts are fixed per date (they don't change between runs), and a few days are
-- skipped so it looks real. Runs once now and then daily, so the window keeps moving forward.
-- Visitors who read in the demo add their own days through log_reading like anyone else.
create or replace function demo_calendar() returns void
language plpgsql security definer set search_path = public as $$
declare
  demo uuid;
  m record;
  k int := 0;
  d date;
  dn int;
  n int;
  start_at int;
  -- Juz 29 surahs in order and their ayah counts (431 ayat, starting at absolute id 5242 = 67:1).
  surahs int[] := array[67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77];
  counts int[] := array[30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50];
begin
  select id into demo from circles where invite_code = 'DEMO';
  if demo is null then return; end if;

  delete from reading_days where circle_id = demo and day < current_date - 40;

  for m in
    select user_id from circle_members where circle_id = demo order by joined_at limit 4
  loop
    k := k + 1;
    -- Up to yesterday (US Eastern), so seeded days never show up as "today" or in the future anywhere.
    for d in select generate_series((now() at time zone 'America/New_York')::date - 21,
                                    (now() at time zone 'America/New_York')::date - 1, '1 day')::date
    loop
      dn := d - date '2026-01-01';
      continue when ((dn * 7 + k * 3) % 5) = 0;           -- some days off
      n := 6 + ((dn * 13 + k * 7) % 20);                    -- 6 to 25 ayat
      start_at := ((dn * 23 + k * 61) % (431 - n));         -- where in Juz 29 they read that day
      insert into reading_days (circle_id, user_id, day, ayat, first_id, last_id, first_key, last_key, updated_at)
        values (demo, m.user_id, d, n, 5242 + start_at, 5242 + start_at + n - 1,
                juz29_key(start_at, surahs, counts), juz29_key(start_at + n - 1, surahs, counts),
                d + time '20:30' + make_interval(mins => k * 17))
        on conflict do nothing;
    end loop;
  end loop;
end;
$$;

-- Turn a position inside Juz 29 (0 = 67:1) into a verse key like 69:12.
create or replace function juz29_key(pos int, surahs int[], counts int[]) returns text
language plpgsql immutable as $$
declare
  i int;
begin
  for i in 1 .. array_length(surahs, 1) loop
    if pos < counts[i] then return surahs[i] || ':' || (pos + 1); end if;
    pos := pos - counts[i];
  end loop;
  return '77:50';
end;
$$;

revoke execute on function demo_calendar() from public, anon, authenticated;
select demo_calendar();
select cron.schedule('demo-calendar', '15 6 * * *', 'select demo_calendar()');
