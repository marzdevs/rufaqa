-- Host controls: the person who made a circle (circles.created_by) can remove a member and make a new invite code.
-- A removed member is blocked from rejoining that circle with the same account.
-- (Sign-in is anonymous, so a new code is the real lock: remove, then share the new code only with friends.)
-- The demo circle (DEMO) can't be changed. Run once in Supabase > SQL Editor, BEFORE pushing the code that uses it.

-- 1. Who is blocked from which circle. No policies: only the functions below read or write it.
create table if not exists circle_blocks (
  circle_id uuid references circles(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  blocked_at timestamptz not null default now(),
  primary key (circle_id, user_id)
);
alter table circle_blocks enable row level security;

-- 2. Remove a member: block them, then take out everything they shared in this circle.
--    Their private journal stays theirs; entries they had shared with this circle become private.
create or replace function remove_member(c uuid, member uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if (select invite_code from circles where id = c) = 'DEMO' then raise exception 'Members can''t be removed from the demo circle'; end if;
  if (select created_by from circles where id = c) is distinct from auth.uid() then
    raise exception 'Only the person who made the circle can remove members';
  end if;
  if member = auth.uid() then raise exception 'You can''t remove yourself'; end if;

  insert into circle_blocks (circle_id, user_id) values (c, member) on conflict do nothing;
  -- Their "Benefited" marks on others' reflections. (Marks on their own reflections go with them: on delete cascade.)
  delete from reflection_benefits
    where user_id = member and reflection_id in (select id from reflections where circle_id = c);
  delete from reflections where circle_id = c and user_id = member;
  delete from progress where circle_id = c and user_id = member;
  delete from juz_finishes where circle_id = c and user_id = member;
  delete from juz_votes where user_id = member and proposal_id in (select id from juz_proposals where circle_id = c);
  update journal_entries set visibility = 'private' where circle_id = c and user_id = member and visibility = 'circle';
  delete from circle_members where circle_id = c and user_id = member;
end;
$$;

-- 3. A fresh invite code. The old one stops working; members already in the circle aren't affected.
create or replace function new_invite_code(c uuid) returns text
language plpgsql security definer set search_path = public as $$
declare
  new_code text;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if (select invite_code from circles where id = c) = 'DEMO' then raise exception 'The demo circle keeps its code'; end if;
  if (select created_by from circles where id = c) is distinct from auth.uid() then
    raise exception 'Only the person who made the circle can change the code';
  end if;
  loop
    new_code := upper(substr(md5(random()::text), 1, 6));
    exit when not exists (select 1 from circles where invite_code = new_code);
  end loop;
  update circles set invite_code = new_code where id = c;
  return new_code;
end;
$$;

-- 4. Joining now refuses anyone who was removed from that circle.
create or replace function join_circle(code text, member_name text)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  found_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select id into found_id from circles where invite_code = upper(trim(code));
  if found_id is null then raise exception 'No circle with that code'; end if;
  if exists (select 1 from circle_blocks where circle_id = found_id and user_id = auth.uid()) then
    raise exception 'You can''t join this circle';
  end if;
  insert into circle_members (circle_id, user_id, display_name)
    values (found_id, auth.uid(), left(trim(member_name), 40))
    on conflict (circle_id, user_id) do update set display_name = excluded.display_name;
  return found_id;
end;
$$;

revoke execute on function remove_member(uuid, uuid) from public, anon;
revoke execute on function new_invite_code(uuid) from public, anon;
revoke execute on function join_circle(text, text) from public, anon;
grant execute on function remove_member(uuid, uuid) to authenticated;
grant execute on function new_invite_code(uuid) to authenticated;
grant execute on function join_circle(text, text) to authenticated;
