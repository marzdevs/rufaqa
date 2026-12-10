-- Keeps the demo circle tidy: every judge or visitor who taps "Try the demo circle" becomes a member,
-- so without this the list and the track would keep growing.
-- Visitors (anyone who isn't one of the 4 seeded members) are removed 6 hours after their last activity,
-- with their spot, reflections and Benefited taps. The seeded members (Aisha, Sara, Huda, Noor) are never touched.
-- Run once in Supabase > SQL Editor. The existing 3-minute schedule picks it up automatically.

create or replace function demo_clear_visitors() returns void
language plpgsql security definer set search_path = public as $$
declare
  demo uuid;
begin
  select id into demo from circles where invite_code = 'DEMO';
  if demo is null then return; end if;

  create temp table old_visitors on commit drop as
    select m.user_id
    from circle_members m
    left join progress p on p.circle_id = m.circle_id and p.user_id = m.user_id
    where m.circle_id = demo
      -- the seeded members are the first 4 who joined
      and m.user_id not in (select user_id from circle_members where circle_id = demo order by joined_at limit 4)
      and greatest(m.joined_at, coalesce(p.updated_at, m.joined_at)) < now() - interval '6 hours';

  delete from reflection_benefits b using reflections r
    where b.reflection_id = r.id and r.circle_id = demo and b.user_id in (select user_id from old_visitors);
  delete from reflections where circle_id = demo and user_id in (select user_id from old_visitors);
  delete from progress where circle_id = demo and user_id in (select user_id from old_visitors);
  delete from circle_members where circle_id = demo and user_id in (select user_id from old_visitors);
end;
$$;

revoke execute on function demo_clear_visitors() from public, anon, authenticated;

select cron.schedule('demo-clear-visitors', '*/30 * * * *', 'select demo_clear_visitors()');
select demo_clear_visitors(); -- run once now
