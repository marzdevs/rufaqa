-- Rufaqa database schema. Paste into Supabase > SQL Editor and run once.
-- Then run 02_reflections.sql.
-- Also turn on: Authentication > Sign In / Providers > "Allow anonymous sign-ins".

create table circles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text unique not null,
  portion_start text not null default '67:1',
  portion_end text not null default '67:15',
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table circle_members (
  circle_id uuid references circles(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  display_name text not null,
  joined_at timestamptz default now(),
  primary key (circle_id, user_id)
);

create table progress (
  circle_id uuid references circles(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  verse_key text not null,            -- e.g. '67:9'
  updated_at timestamptz default now(),
  primary key (circle_id, user_id)
);

create table reflections (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid references circles(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  verse_key text not null,
  body text not null check (char_length(body) <= 1000),
  created_at timestamptz default now()
);

create table journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  circle_id uuid references circles(id) on delete set null,
  verse_key text,
  title text,
  body text not null,
  visibility text not null default 'private' check (visibility in ('private', 'circle')),
  created_at timestamptz default now()
);

-- Helper: is the signed-in user a member of this circle?
create or replace function is_member(c uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from circle_members where circle_id = c and user_id = auth.uid());
$$;

-- Let signed-in users reach these tables through the API. RLS below still decides which rows.
-- (Needed if "Grant API access to new tables automatically" was off when the project was created.)
grant usage on schema public to authenticated;
grant select on circles, circle_members to authenticated;
grant select, insert, update on progress, reflections, journal_entries to authenticated;

-- Row Level Security: people only see circles they belong to.
alter table circles enable row level security;
alter table circle_members enable row level security;
alter table progress enable row level security;
alter table reflections enable row level security;
alter table journal_entries enable row level security;

create policy "members read circle" on circles for select using (is_member(id));
-- Circles are created only through create_circle() below (no direct insert policy).

create policy "members see each other" on circle_members for select using (is_member(circle_id));
-- Joining happens only through join_circle() below, so you need the invite code.

create policy "members read progress" on progress for select using (is_member(circle_id));
create policy "write own progress" on progress for insert with check (auth.uid() = user_id and is_member(circle_id));
create policy "update own progress" on progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "members read reflections" on reflections for select using (is_member(circle_id));
create policy "post own reflections" on reflections for insert with check (auth.uid() = user_id and is_member(circle_id));

create policy "read own or shared journal" on journal_entries for select
  using (auth.uid() = user_id or (visibility = 'circle' and is_member(circle_id)));
create policy "write own journal" on journal_entries for insert with check (auth.uid() = user_id);
create policy "edit own journal" on journal_entries for update using (auth.uid() = user_id);

-- Create a circle and join it as its first member, in one step.
-- (A plain insert can't read the new row back: RLS only shows circles you're a member of.)
create or replace function create_circle(circle_name text, member_name text)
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
  insert into circles (name, invite_code, created_by)
    values (left(trim(circle_name), 60), new_code, auth.uid())
    returning id into new_id;
  insert into circle_members (circle_id, user_id, display_name)
    values (new_id, auth.uid(), left(trim(member_name), 40));
  return query select new_id, new_code;
end;
$$;

-- Join a circle with its invite code. Joining twice just updates your name.
create or replace function join_circle(code text, member_name text)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  found_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select id into found_id from circles where invite_code = upper(trim(code));
  if found_id is null then raise exception 'No circle with that code'; end if;
  insert into circle_members (circle_id, user_id, display_name)
    values (found_id, auth.uid(), left(trim(member_name), 40))
    on conflict (circle_id, user_id) do update set display_name = excluded.display_name;
  return found_id;
end;
$$;

-- Only signed-in users may call these.
revoke execute on function create_circle(text, text) from public, anon;
revoke execute on function join_circle(text, text) from public, anon;
grant execute on function create_circle(text, text) to authenticated;
grant execute on function join_circle(text, text) to authenticated;
