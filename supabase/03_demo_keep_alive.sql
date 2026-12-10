-- Keeps the demo circle feeling alive for judges, whenever they open it.
-- Every 3 minutes: Huda moves one ayah forward (looping 67:5 -> 67:11), so she always shows
-- "Reading now", and Aisha/Sara's "Finished" times stay recent instead of turning into "3 days ago".
-- Only touches the demo circle (invite code DEMO). Run once in Supabase > SQL Editor.

create extension if not exists pg_cron;

create or replace function demo_keep_alive() returns void
language plpgsql security definer set search_path = public as $$
declare
  demo uuid;
  huda uuid;
  cur int;
begin
  select id into demo from circles where invite_code = 'DEMO';
  if demo is null then return; end if;

  select user_id into huda from circle_members where circle_id = demo and display_name = 'Huda';
  if huda is not null then
    select split_part(verse_key, ':', 2)::int into cur from progress where circle_id = demo and user_id = huda;
    cur := coalesce(cur, 4) + 1;
    if cur > 11 then cur := 5; end if;
    insert into progress (circle_id, user_id, verse_key, updated_at)
      values (demo, huda, '67:' || cur, now())
      on conflict (circle_id, user_id) do update set verse_key = excluded.verse_key, updated_at = now();
  end if;

  update progress p set updated_at = now() - interval '95 minutes'
    from circle_members m
    where m.circle_id = demo and m.user_id = p.user_id and p.circle_id = demo and m.display_name = 'Aisha';
  update progress p set updated_at = now() - interval '60 minutes'
    from circle_members m
    where m.circle_id = demo and m.user_id = p.user_id and p.circle_id = demo and m.display_name = 'Sara';
end;
$$;

-- Nobody can call it from the app; only the scheduler runs it.
revoke execute on function demo_keep_alive() from public, anon, authenticated;

select cron.schedule('demo-keep-alive', '*/3 * * * *', 'select demo_keep_alive()');
select demo_keep_alive(); -- run once now
