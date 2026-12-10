-- Lets judges try changing the juz in the demo circle without breaking it for the next visitor.
-- Sara always has an open suggestion: "move to Juz 30" (1 of 2 agreed). Any visitor can tap Agree, the circle
-- moves to Juz 30, and they see the "Move with my companions / Keep reading" choice.
-- About 10 minutes after it passes, this job puts the demo back on Juz 29, removes the "moved" note,
-- and opens a fresh suggestion from Sara. Visitors still can't start their own suggestion in the demo.
-- Run once in Supabase > SQL Editor (after 08_juz_vote.sql).

create or replace function demo_vote_cycle() returns void
language plpgsql security definer set search_path = public as $$
declare
  demo uuid;
  sara uuid;
  last juz_proposals%rowtype;
  pid uuid;
begin
  select id into demo from circles where invite_code = 'DEMO';
  if demo is null then return; end if;
  select user_id into sara from circle_members
    where circle_id = demo and display_name = 'Sara'
      and user_id in (select user_id from circle_members where circle_id = demo order by joined_at limit 4)
    limit 1;
  if sara is null then return; end if;

  select * into last from juz_proposals where circle_id = demo order by created_at desc limit 1;

  -- Passed more than 10 minutes ago: back to Juz 29, and tidy Circle talk.
  if last.passed_at is not null and last.passed_at < now() - interval '10 minutes' then
    update circles set juz = 29 where id = demo;
    delete from reflections where circle_id = demo and title like 'The circle moved to Juz %';
  end if;

  -- No open suggestion and the demo is on Juz 29: Sara suggests Juz 30 again.
  if (select juz from circles where id = demo) = 29
     and not exists (select 1 from juz_proposals where circle_id = demo and passed_at is null and expires_at > now()) then
    delete from juz_proposals where circle_id = demo; -- old ones (votes go with them)
    insert into juz_proposals (circle_id, juz, proposed_by, created_at, expires_at)
      values (demo, 30, sara, now() - interval '3 hours', now() + interval '45 hours')
      returning id into pid;
    insert into juz_votes (proposal_id, user_id, created_at) values (pid, sara, now() - interval '3 hours');
  end if;
end;
$$;

revoke execute on function demo_vote_cycle() from public, anon, authenticated;
select cron.schedule('demo-vote-cycle', '*/2 * * * *', 'select demo_vote_cycle()');
select demo_vote_cycle(); -- open Sara's suggestion now
