-- One-tap cheers: preset messages between friends in a circle. No free text, so nothing unkind can be sent.
--   finish  "Masha'Allah on finishing Juz 3"   (only if they finished a juz in the last 3 days)
--   keep    "Keep going from 67:9"               (only if they've started)
--   start   "Start with us, bismillah"           (anyone)
--   join    "I'm reading now, join me?"          (anyone)
-- One of each kind per friend per day. Everyone in the circle can see the circle's cheers.
-- Run once in Supabase > SQL Editor, BEFORE pushing the code that uses it.

create table if not exists cheers (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null,
  from_user uuid not null,
  to_user uuid not null,
  kind text not null check (kind in ('finish', 'keep', 'start', 'join')),
  detail text,                      -- the juz (finish) or verse key (keep), filled in by send_cheer
  day date not null,                -- the sender's local date
  created_at timestamptz not null default now(),
  check (from_user <> to_user),
  unique (circle_id, from_user, to_user, kind, day),
  -- Tied to membership: leaving or being removed from a circle deletes your cheers there too.
  foreign key (circle_id, from_user) references circle_members (circle_id, user_id) on delete cascade,
  foreign key (circle_id, to_user) references circle_members (circle_id, user_id) on delete cascade
);
create index if not exists cheers_recent on cheers (circle_id, created_at desc);
alter table cheers enable row level security;
grant select on cheers to authenticated;
drop policy if exists "members read cheers" on cheers;
create policy "members read cheers" on cheers for select using (is_member(circle_id));
-- Nobody writes directly: cheers only go through send_cheer().

-- Send a cheer. d is your local date (allowed within a day of the server's, for time zones).
-- Returns the detail shown in the message (juz or verse key), or null.
create or replace function send_cheer(c uuid, to_member uuid, k text, d date) returns text
language plpgsql security definer set search_path = public as $$
declare
  info text;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if not is_member(c) then raise exception 'Not a member of this circle'; end if;
  if to_member = auth.uid() then raise exception 'Cheer a friend, not yourself'; end if;
  if not exists (select 1 from circle_members where circle_id = c and user_id = to_member) then
    raise exception 'They are not in this circle';
  end if;
  if d < current_date - 1 or d > current_date + 1 then raise exception 'That date is not today'; end if;

  if k = 'finish' then
    select juz::text into info from juz_finishes
      where circle_id = c and user_id = to_member and finished_at > now() - interval '3 days'
      order by finished_at desc limit 1;
    if info is null then raise exception 'No juz finished recently'; end if;
  elsif k = 'keep' then
    select verse_key into info from progress where circle_id = c and user_id = to_member;
    if info is null then raise exception 'They have not started yet'; end if;
  elsif k not in ('start', 'join') then
    raise exception 'Unknown cheer';
  end if;

  insert into cheers (circle_id, from_user, to_user, kind, detail, day)
    values (c, auth.uid(), to_member, k, info, d)
    on conflict (circle_id, from_user, to_user, kind, day) do nothing;
  return info;
end;
$$;
revoke execute on function send_cheer(uuid, uuid, text, date) from public, anon;
grant execute on function send_cheer(uuid, uuid, text, date) to authenticated;

-- Demo circle: the seeded companions cheer each other, and welcome visitors (judges) who haven't started,
-- so the demo shows cheers right away. Runs every 2 minutes; only touches the demo circle.
create or replace function demo_cheers() returns void
language plpgsql security definer set search_path = public as $$
declare
  demo uuid;
  aisha uuid; sara uuid; huda uuid; noor uuid;
  last_juz text;
begin
  select id into demo from circles where invite_code = 'DEMO';
  if demo is null then return; end if;
  select user_id into aisha from circle_members where circle_id = demo and display_name = 'Aisha' order by joined_at limit 1;
  select user_id into sara from circle_members where circle_id = demo and display_name = 'Sara' order by joined_at limit 1;
  select user_id into huda from circle_members where circle_id = demo and display_name = 'Huda' order by joined_at limit 1;
  select user_id into noor from circle_members where circle_id = demo and display_name = 'Noor' order by joined_at limit 1;
  if aisha is null or sara is null or huda is null or noor is null then return; end if;

  select coalesce(max(juz), 28)::text into last_juz from juz_finishes where circle_id = demo and user_id = aisha;
  insert into cheers (circle_id, from_user, to_user, kind, detail, day, created_at) values
    (demo, sara, aisha, 'finish', last_juz, current_date, now() - interval '50 minutes'),
    (demo, aisha, noor, 'start', null, current_date, now() - interval '35 minutes'),
    (demo, noor, huda, 'keep', (select verse_key from progress where circle_id = demo and user_id = huda), current_date, now() - interval '20 minutes')
  -- Keep their times recent ("20 min ago"), like demo_keep_alive does for reading.
  on conflict (circle_id, from_user, to_user, kind, day) do update set created_at = excluded.created_at, detail = excluded.detail;

  -- Visitors who joined in the last 6 hours get a welcome from Aisha once a day.
  insert into cheers (circle_id, from_user, to_user, kind, detail, day)
    select demo, aisha, m.user_id, 'start', null, current_date
    from circle_members m
    where m.circle_id = demo
      and m.user_id not in (aisha, sara, huda, noor)
      and m.joined_at > now() - interval '6 hours'
  on conflict (circle_id, from_user, to_user, kind, day) do nothing;
end;
$$;
revoke execute on function demo_cheers() from public, anon, authenticated;

create extension if not exists pg_cron;
select cron.unschedule('demo-cheers') where exists (select 1 from cron.job where jobname = 'demo-cheers');
select cron.schedule('demo-cheers', '*/2 * * * *', 'select demo_cheers()');
select demo_cheers(); -- run once now
