-- Reading by juz: each circle picks a juz to start from, and everyone reads at their own pace.
-- Whoever finishes a juz moves straight on to the next one. Finishes are recorded so the circle can
-- see "Finished Juz 29" and who finished first.
-- Run once in Supabase > SQL Editor, BEFORE pushing the code that uses it.

-- 1. The circle's starting juz, and which juz each member is on now.
alter table circles add column if not exists juz int not null default 1 check (juz between 1 and 30);
alter table progress add column if not exists juz int check (juz between 1 and 30);

-- 2. Finished juz.
create table if not exists juz_finishes (
  circle_id uuid references circles(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  juz int not null check (juz between 1 and 30),
  finished_at timestamptz not null default now(),
  primary key (circle_id, user_id, juz)
);
alter table juz_finishes enable row level security;
grant select, insert on juz_finishes to authenticated;
drop policy if exists "members read finishes" on juz_finishes;
create policy "members read finishes" on juz_finishes for select using (is_member(circle_id));
drop policy if exists "record own finish" on juz_finishes;
create policy "record own finish" on juz_finishes for insert with check (auth.uid() = user_id and is_member(circle_id));

-- 3. Creating a circle now takes the starting juz (default 1).
drop function if exists create_circle(text, text);
create or replace function create_circle(circle_name text, member_name text, start_juz int default 1)
returns table (circle_id uuid, invite_code text)
language plpgsql security definer set search_path = public as $$
declare
  new_id uuid;
  new_code text;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  loop
    new_code := upper(substr(md5(random()::text), 1, 6));
    exit when not exists (select 1 from circles c where c.invite_code = new_code);
  end loop;
  insert into circles (name, invite_code, created_by, juz)
    values (left(trim(circle_name), 60), new_code, auth.uid(), greatest(1, least(30, coalesce(start_juz, 1))))
    returning id into new_id;
  insert into circle_members (circle_id, user_id, display_name)
    values (new_id, auth.uid(), left(trim(member_name), 40));
  return query select new_id, new_code;
end;
$$;
revoke execute on function create_circle(text, text, int) from public, anon;
grant execute on function create_circle(text, text, int) to authenticated;

-- 4. The demo circle reads Juz 29 (Al-Mulk to Al-Mursalat, 67:1 to 77:50).
--    Aisha finished it first and Sara second; both are now in Juz 30. Huda is reading in Juz 29. Noor hasn't started.
do $$
declare
  demo uuid;
  aisha uuid; sara uuid; huda uuid;
begin
  select id into demo from circles where invite_code = 'DEMO';
  if demo is null then return; end if;
  update circles set juz = 29 where id = demo;
  select user_id into aisha from circle_members where circle_id = demo and display_name = 'Aisha' order by joined_at limit 1;
  select user_id into sara from circle_members where circle_id = demo and display_name = 'Sara' order by joined_at limit 1;
  select user_id into huda from circle_members where circle_id = demo and display_name = 'Huda' order by joined_at limit 1;

  insert into juz_finishes (circle_id, user_id, juz, finished_at) values
    (demo, aisha, 29, now() - interval '20 hours'),
    (demo, sara, 29, now() - interval '9 hours')
  on conflict do nothing;
  update progress set juz = 30, verse_key = '80:12' where circle_id = demo and user_id = aisha;
  update progress set juz = 30, verse_key = '78:30' where circle_id = demo and user_id = sara;
  update progress set juz = 29, verse_key = '73:6' where circle_id = demo and user_id = huda;
end $$;

-- 5. Keep the demo alive: Huda reads Al-Muzzammil (73:1 to 73:20) in a loop, one ayah every 3 minutes.
create or replace function demo_keep_alive() returns void
language plpgsql security definer set search_path = public as $$
declare
  demo uuid;
  huda uuid;
  cur int;
begin
  select id into demo from circles where invite_code = 'DEMO';
  if demo is null then return; end if;

  select user_id into huda from circle_members where circle_id = demo and display_name = 'Huda' order by joined_at limit 1;
  if huda is not null then
    select case when split_part(verse_key, ':', 1) = '73' then split_part(verse_key, ':', 2)::int end
      into cur from progress where circle_id = demo and user_id = huda;
    cur := coalesce(cur, 0) + 1;
    if cur > 20 then cur := 1; end if;
    insert into progress (circle_id, user_id, verse_key, juz, updated_at)
      values (demo, huda, '73:' || cur, 29, now())
      on conflict (circle_id, user_id) do update set verse_key = excluded.verse_key, juz = 29, updated_at = now();
  end if;

  update progress p set updated_at = now() - interval '95 minutes'
    from circle_members m
    where m.circle_id = demo and m.user_id = p.user_id and p.circle_id = demo and m.display_name = 'Aisha';
  update progress p set updated_at = now() - interval '60 minutes'
    from circle_members m
    where m.circle_id = demo and m.user_id = p.user_id and p.circle_id = demo and m.display_name = 'Sara';
end;
$$;
revoke execute on function demo_keep_alive() from public, anon, authenticated;
select demo_keep_alive();
