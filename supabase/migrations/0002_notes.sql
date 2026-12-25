-- Personal notes: one note per (user, question). Private to the user.
-- Run this in the Supabase SQL editor AFTER 0001_init.sql. Run it only once.

create table public.user_notes (
  user_id     uuid not null references auth.users (id) on delete cascade,
  question_id text not null references public.questions (id) on delete cascade,
  -- The app trims text and deletes empty notes; the database enforces the same limits.
  body        text not null check (char_length(body) between 1 and 2000),
  updated_at  timestamptz not null default now(),
  primary key (user_id, question_id)
);

create trigger user_notes_touch
  before update on public.user_notes
  for each row execute function public.touch_updated_at();

alter table public.user_notes enable row level security;

create policy "own notes: select" on public.user_notes
  for select to authenticated using (user_id = (select auth.uid()));

create policy "own notes: insert" on public.user_notes
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "own notes: update" on public.user_notes
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own notes: delete" on public.user_notes
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.user_notes from anon, authenticated;
grant select, insert, update, delete on public.user_notes to authenticated;
