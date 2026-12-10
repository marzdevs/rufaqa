-- Unique member colors: 8 new deeper shades (16 colors in all), and each color belongs to one person per circle.
-- If the color you ask for is taken, you get its other shade (rose <-> berry), or else the first free color.
-- Run once in Supabase > SQL Editor, BEFORE pushing the code that uses it.

-- 1. Allow the 16 colors.
alter table circle_members drop constraint if exists circle_members_color_check;
alter table circle_members add constraint circle_members_color_check check (color in (
  'peach', 'rose', 'sand', 'sage', 'aqua', 'sky', 'lilac', 'stone',
  'terracotta', 'berry', 'amber', 'forest', 'teal', 'navy', 'plum', 'slate'
));

-- 2. Clear duplicates that exist today: whoever joined first keeps the color, later ones go back to automatic.
update circle_members m set color = null
where color is not null
  and exists (
    select 1 from circle_members o
    where o.circle_id = m.circle_id and o.color = m.color
      and (o.joined_at < m.joined_at or (o.joined_at = m.joined_at and o.user_id < m.user_id))
  );

-- 3. One person per color in a circle (the database itself refuses a second, even at the same moment).
create unique index if not exists circle_members_one_color on circle_members (circle_id, color) where color is not null;

-- 4. Set your color. Returns the color you actually got.
drop function if exists set_my_color(uuid, text);
create or replace function set_my_color(c uuid, new_color text) returns text
language plpgsql security definer set search_path = public as $$
declare
  palette text[] := array['peach', 'rose', 'sand', 'sage', 'aqua', 'sky', 'lilac', 'stone',
                          'terracotta', 'berry', 'amber', 'forest', 'teal', 'navy', 'plum', 'slate'];
  pairs text[] := array['terracotta', 'berry', 'amber', 'forest', 'teal', 'navy', 'plum', 'slate',
                        'peach', 'rose', 'sand', 'sage', 'aqua', 'sky', 'lilac', 'stone'];
  pos int;
  candidates text[];
  pick text;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if not is_member(c) then raise exception 'Not a member of this circle'; end if;
  pos := array_position(palette, new_color);
  if pos is null then raise exception 'Not one of the colors'; end if;

  -- Try what you asked for, then its other shade, then every other color in order.
  candidates := array[new_color, pairs[pos]] || palette;
  foreach pick in array candidates loop
    -- Already yours: nothing to do.
    if exists (select 1 from circle_members where circle_id = c and user_id = auth.uid() and color = pick) then
      return pick;
    end if;
    begin
      update circle_members set color = pick where circle_id = c and user_id = auth.uid();
      return pick;
    exception when unique_violation then
      -- Someone else has it: try the next one.
    end;
  end loop;
  return null; -- all 16 taken: you keep an automatic color
end;
$$;
revoke execute on function set_my_color(uuid, text) from public, anon;
grant execute on function set_my_color(uuid, text) to authenticated;
