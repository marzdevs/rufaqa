-- Demo circle reflections (personal reflections from the demo friends, not explanations of the verses).
-- Run in Supabase > SQL Editor after 02_reflections.sql. Safe to re-run: it clears the demo's reflections first.

with c as (select id from circles where invite_code = 'DEMO'),
m as (select user_id, display_name from circle_members where circle_id = (select id from c))
delete from reflections where circle_id = (select id from c) and user_id in (select user_id from m);

with c as (select id from circles where invite_code = 'DEMO'),
m as (select user_id, display_name from circle_members where circle_id = (select id from c)),
r(name, verse_key, body, mins_ago) as (values
  ('Aisha', '67:2', 'Best in deed, not most in deed. That took pressure off me. I''m doing fewer things this week, but doing them properly.', 140),
  ('Huda',  '67:1', 'Read this before a stressful week at work. Not everything is in my hands, and somehow that was a relief.', 95),
  ('Sara',  '67:3', 'After reading about looking at the sky again and again, I went outside after Maghrib and just looked up for a while.', 70),
  ('Aisha', '67:13', 'Whether I say it quietly or out loud, it is known. A reminder to watch what I say about people when they are not there.', 50),
  ('Noor',  null,    'Haven''t started today''s portion yet, but reading everyone''s reflections made me want to. Starting after Isha.', 20)
)
insert into reflections (circle_id, user_id, verse_key, body, created_at)
select (select id from c), m.user_id, r.verse_key, r.body, now() - make_interval(mins => r.mins_ago)
from r join m on m.display_name = r.name;

-- A few "Benefited" marks between the demo friends.
with c as (select id from circles where invite_code = 'DEMO'),
m as (select user_id, display_name from circle_members where circle_id = (select id from c)),
b(reader, author, verse_key) as (values
  ('Sara', 'Aisha', '67:2'), ('Huda', 'Aisha', '67:2'), ('Noor', 'Aisha', '67:2'),
  ('Aisha', 'Sara', '67:3'), ('Huda', 'Sara', '67:3'),
  ('Sara', 'Huda', '67:1')
)
insert into reflection_benefits (reflection_id, user_id)
select refl.id, reader.user_id
from b
join m reader on reader.display_name = b.reader
join m author on author.display_name = b.author
join reflections refl on refl.user_id = author.user_id and refl.verse_key = b.verse_key and refl.circle_id = (select id from c)
on conflict do nothing;
