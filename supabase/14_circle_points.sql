-- Circle points: a leaderboard inside one circle only (never across circles).
-- Points are counted from what Rufaqa already saves, so past reading counts too. No points table.
--   10  each day you read          (reading_days)
--   50  each juz you finish        (juz_finishes)
--    5  each reflection you share  (at most 3 a day count; the automatic "Finished Juz" posts don't)
--    2  each "Benefited" a friend gives your reflection (your own taps don't count)
-- No points per ayah, so reading fast never beats reading steadily.
-- Run once in Supabase > SQL Editor, BEFORE pushing the code that uses it.

drop function if exists circle_points(uuid, date, timestamptz);
create or replace function circle_points(c uuid, since_day date default null, since_at timestamptz default null)
returns table (member uuid, days_read int, juz_finished int, reflections_shared int, benefited int, points int)
language sql stable security definer set search_path = public as $$
  with
  -- Only members of the circle can see its points.
  people as (
    select m.user_id
    from circle_members m
    join circles ci on ci.id = m.circle_id
    where m.circle_id = c
      and is_member(c)
      -- Demo circle: the 4 seeded companions and you, not the other visitors.
      and (
        ci.invite_code <> 'DEMO'
        or m.user_id = auth.uid()
        or m.user_id in (select x.user_id from circle_members x where x.circle_id = c order by x.joined_at limit 4)
      )
  ),
  d as (
    select rd.user_id, count(*) as n
    from reading_days rd
    where rd.circle_id = c and (since_day is null or rd.day >= since_day)
    group by rd.user_id
  ),
  f as (
    select jf.user_id, count(*) as n
    from juz_finishes jf
    where jf.circle_id = c and (since_at is null or jf.finished_at >= since_at)
    group by jf.user_id
  ),
  r as (
    select per_day.user_id, sum(least(per_day.n, 3)) as n
    from (
      select re.user_id, (re.created_at at time zone 'utc')::date, count(*) as n
      from reflections re
      where re.circle_id = c
        and coalesce(re.title, '') not like 'Finished Juz%'
        and (since_at is null or re.created_at >= since_at)
      group by 1, 2
    ) per_day
    group by per_day.user_id
  ),
  b as (
    select re.user_id, count(*) as n
    from reflection_benefits rb
    join reflections re on re.id = rb.reflection_id
    where re.circle_id = c
      and rb.user_id <> re.user_id
      and (since_at is null or rb.created_at >= since_at)
    group by re.user_id
  )
  select
    p.user_id,
    coalesce(d.n, 0)::int,
    coalesce(f.n, 0)::int,
    coalesce(r.n, 0)::int,
    coalesce(b.n, 0)::int,
    (coalesce(d.n, 0) * 10 + coalesce(f.n, 0) * 50 + coalesce(r.n, 0) * 5 + coalesce(b.n, 0) * 2)::int
  from people p
  left join d on d.user_id = p.user_id
  left join f on f.user_id = p.user_id
  left join r on r.user_id = p.user_id
  left join b on b.user_id = p.user_id
  order by 6 desc;
$$;
revoke execute on function circle_points(uuid, date, timestamptz) from public, anon;
grant execute on function circle_points(uuid, date, timestamptz) to authenticated;
