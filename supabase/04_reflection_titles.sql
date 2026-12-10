-- Journal notes shared with the circle are posted as reflections, so they can keep their title.
-- Paste into Supabase > SQL Editor and run once.
alter table reflections add column if not exists title text check (char_length(title) <= 80);
