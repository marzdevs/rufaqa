-- Step 2: "Benefited" on reflections, free-text circle talk posts, and deletes.
-- Paste into Supabase > SQL Editor and run once (after schema.sql).

-- Circle talk posts can be about the whole portion, not one ayah.
alter table reflections alter column verse_key drop not null;

-- "Benefited": one per person per reflection.
create table reflection_benefits (
  reflection_id uuid references reflections(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz default now(),
  primary key (reflection_id, user_id)
);
alter table reflection_benefits enable row level security;
grant select, insert, delete on reflection_benefits to authenticated;

create policy "members read benefits" on reflection_benefits for select
  using (exists (select 1 from reflections r where r.id = reflection_id and is_member(r.circle_id)));
create policy "mark benefited" on reflection_benefits for insert
  with check (auth.uid() = user_id and exists (select 1 from reflections r where r.id = reflection_id and is_member(r.circle_id)));
create policy "unmark benefited" on reflection_benefits for delete using (auth.uid() = user_id);

-- Delete your own reflections and journal entries.
grant delete on reflections, journal_entries to authenticated;
create policy "delete own reflections" on reflections for delete using (auth.uid() = user_id);
create policy "delete own journal" on journal_entries for delete using (auth.uid() = user_id);

-- Fix: a journal entry shared with a circle must be one you belong to
-- (before, anyone could post a "circle" entry into any circle's journal).
drop policy "write own journal" on journal_entries;
create policy "write own journal" on journal_entries for insert
  with check (auth.uid() = user_id and (visibility = 'private' or is_member(circle_id)));
drop policy "edit own journal" on journal_entries;
create policy "edit own journal" on journal_entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and (visibility = 'private' or is_member(circle_id)));
