-- Member colors: each companion picks a color that, with their name, is their identity in the circle
-- (track, avatars, reflections, calendar). Stored per circle, so you can be lilac in one circle and sky in another.
-- Anyone without a chosen color keeps the automatic one. Run once in Supabase > SQL Editor, BEFORE pushing.

alter table circle_members add column if not exists color text
  check (color in ('peach', 'rose', 'sand', 'sage', 'aqua', 'sky', 'lilac', 'stone'));

-- Change your own color (only yours: members can't update circle_members directly).
create or replace function set_my_color(c uuid, new_color text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if not is_member(c) then raise exception 'Not a member of this circle'; end if;
  update circle_members set color = new_color where circle_id = c and user_id = auth.uid();
end;
$$;
revoke execute on function set_my_color(uuid, text) from public, anon;
grant execute on function set_my_color(uuid, text) to authenticated;

-- Demo circle: give the seeded companions distinct colors.
update circle_members m set color = v.color
from (values ('Aisha', 'rose'), ('Sara', 'sand'), ('Huda', 'aqua'), ('Noor', 'lilac')) as v(name, color)
where m.display_name = v.name
  and m.circle_id = (select id from circles where invite_code = 'DEMO');
