-- Rafiq database schema. Paste into Supabase > SQL Editor and run once.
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
language sql security definer stable as $$
  select exists (select 1 from circle_members where circle_id = c and user_id = auth.uid());
$$;

-- Row Level Security: people only see circles they belong to.
alter table circles enable row level security;
alter table circle_members enable row level security;
alter table progress enable row level security;
alter table reflections enable row level security;
alter table journal_entries enable row level security;

create policy "members read circle" on circles for select using (is_member(id));
create policy "signed-in users create circles" on circles for insert with check (auth.uid() = created_by);

create policy "members see each other" on circle_members for select using (is_member(circle_id));
create policy "join as yourself" on circle_members for insert with check (auth.uid() = user_id);

create policy "members read progress" on progress for select using (is_member(circle_id));
create policy "write own progress" on progress for insert with check (auth.uid() = user_id and is_member(circle_id));
create policy "update own progress" on progress for update using (auth.uid() = user_id);

create policy "members read reflections" on reflections for select using (is_member(circle_id));
create policy "post own reflections" on reflections for insert with check (auth.uid() = user_id and is_member(circle_id));

create policy "read own or shared journal" on journal_entries for select
  using (auth.uid() = user_id or (visibility = 'circle' and is_member(circle_id)));
create policy "write own journal" on journal_entries for insert with check (auth.uid() = user_id);
create policy "edit own journal" on journal_entries for update using (auth.uid() = user_id);

-- Joining by invite code: a non-member can't read circles yet, so look it up with this function.
create or replace function circle_id_for_code(code text) returns uuid
language sql security definer stable as $$
  select id from circles where invite_code = upper(code);
$$;
