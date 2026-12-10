-- Changing the circle's juz together.
-- Anyone in the circle can suggest a juz. It passes when 2 people agree (the person who suggested it counts as one).
-- When it passes, the circle's juz changes and a note goes to Circle talk. Each person then chooses in the app
-- to move with their companions or keep reading their current juz.
-- A suggestion expires after 2 days. Only one can be open at a time. The demo circle (DEMO) can't be changed.
-- Run once in Supabase > SQL Editor, BEFORE pushing the code that uses it.

create table if not exists juz_proposals (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid references circles(id) on delete cascade,
  juz int not null check (juz between 1 and 30),
  proposed_by uuid references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '2 days',
  passed_at timestamptz
);

create table if not exists juz_votes (
  proposal_id uuid references juz_proposals(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (proposal_id, user_id)
);

alter table juz_proposals enable row level security;
alter table juz_votes enable row level security;
grant select on juz_proposals, juz_votes to authenticated;

-- Members can read; nobody writes directly. Suggesting and agreeing only happen through the functions below,
-- so the "2 agree" rule can't be skipped.
drop policy if exists "members read proposals" on juz_proposals;
create policy "members read proposals" on juz_proposals for select using (is_member(circle_id));
drop policy if exists "members read votes" on juz_votes;
create policy "members read votes" on juz_votes for select
  using (exists (select 1 from juz_proposals p where p.id = proposal_id and is_member(p.circle_id)));

create or replace function propose_juz(c uuid, new_juz int) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  pid uuid;
begin
  if not is_member(c) then raise exception 'Only members can suggest a juz'; end if;
  if (select invite_code from circles where id = c) = 'DEMO' then raise exception 'The demo circle stays on Juz 29'; end if;
  if new_juz not between 1 and 30 then raise exception 'Pick a juz from 1 to 30'; end if;
  if new_juz = (select juz from circles where id = c) then raise exception 'Your circle is already on Juz %', new_juz; end if;
  if exists (select 1 from juz_proposals where circle_id = c and passed_at is null and expires_at > now()) then
    raise exception 'There is already a suggestion waiting. Agree to it or wait for it to expire.';
  end if;
  insert into juz_proposals (circle_id, juz, proposed_by) values (c, new_juz, auth.uid()) returning id into pid;
  insert into juz_votes (proposal_id, user_id) values (pid, auth.uid());
  return pid;
end;
$$;

create or replace function agree_juz(p uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  prop juz_proposals%rowtype;
  votes int;
  names text;
begin
  select * into prop from juz_proposals where id = p for update;
  if prop.id is null or not is_member(prop.circle_id) then raise exception 'Suggestion not found'; end if;
  if prop.passed_at is not null then return true; end if;
  if prop.expires_at <= now() then raise exception 'This suggestion has expired'; end if;

  insert into juz_votes (proposal_id, user_id) values (p, auth.uid()) on conflict do nothing;
  select count(*) into votes from juz_votes where proposal_id = p;
  if votes < 2 then return false; end if;

  -- Passed: change the circle's juz and tell the circle.
  update juz_proposals set passed_at = now() where id = p;
  update circles set juz = prop.juz where id = prop.circle_id;
  select string_agg(m.display_name, ' and ' order by v.created_at) into names
    from juz_votes v join circle_members m on m.user_id = v.user_id and m.circle_id = prop.circle_id
    where v.proposal_id = p;
  insert into reflections (circle_id, user_id, verse_key, title, body)
    values (prop.circle_id, prop.proposed_by, null, 'The circle moved to Juz ' || prop.juz,
            'Agreed by ' || coalesce(names, 'the circle') || '. Move with your companions from the circle home, or finish your current juz first.');
  return true;
end;
$$;

revoke execute on function propose_juz(uuid, int) from public, anon;
revoke execute on function agree_juz(uuid) from public, anon;
grant execute on function propose_juz(uuid, int) to authenticated;
grant execute on function agree_juz(uuid) to authenticated;
