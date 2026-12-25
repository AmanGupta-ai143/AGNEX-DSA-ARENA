-- AGNEX schema: public catalog (sheets, topics, questions) + private user progress.
-- Run in the Supabase SQL editor (or `supabase db push`). Safe to read top to bottom.

-- ---------------------------------------------------------------------
-- Catalog tables: readable by everyone, writable by nobody from the client.
-- (Seed data is loaded with supabase/seed.sql using the SQL editor / service role.)
-- ---------------------------------------------------------------------

create table public.sheets (
  id          text primary key,
  name        text not null,
  description text not null,
  categories  text[] not null default '{}',
  sort_order  integer not null default 0
);

create table public.topics (
  sheet_id   text not null references public.sheets (id) on delete cascade,
  id         text not null,
  name       text not null,
  sort_order integer not null default 0,
  primary key (sheet_id, id)
);

create table public.questions (
  id         text primary key,
  sheet_id   text not null,
  topic_id   text not null,
  title      text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  platform   text not null check (platform in ('leetcode', 'geeksforgeeks')),
  -- Only https links can ever be stored; the app also validates the host.
  url        text check (url is null or url ~ '^https://'),
  sort_order integer not null default 0,
  foreign key (sheet_id, topic_id) references public.topics (sheet_id, id) on delete cascade
);

create index questions_topic_idx on public.questions (sheet_id, topic_id, sort_order);

-- ---------------------------------------------------------------------
-- Per-user progress: one row per (user, question). Private to the user.
-- ---------------------------------------------------------------------

create table public.user_progress (
  user_id     uuid not null references auth.users (id) on delete cascade,
  question_id text not null references public.questions (id) on delete cascade,
  completed   boolean not null default false,
  bookmarked  boolean not null default false,
  updated_at  timestamptz not null default now(),
  primary key (user_id, question_id),
  -- A row with both flags false carries no information; the app deletes it instead.
  check (completed or bookmarked)
);

create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger user_progress_touch
  before update on public.user_progress
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------

alter table public.sheets        enable row level security;
alter table public.topics        enable row level security;
alter table public.questions     enable row level security;
alter table public.user_progress enable row level security;

-- Catalog: anyone may read. No insert/update/delete policies exist, so those are denied.
create policy "catalog is public" on public.sheets    for select to anon, authenticated using (true);
create policy "catalog is public" on public.topics    for select to anon, authenticated using (true);
create policy "catalog is public" on public.questions for select to anon, authenticated using (true);

-- Progress: a signed-in user can only see and change their own rows.
-- (select auth.uid()) is wrapped so Postgres evaluates it once per query, not per row.
create policy "own progress: select" on public.user_progress
  for select to authenticated using (user_id = (select auth.uid()));

create policy "own progress: insert" on public.user_progress
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "own progress: update" on public.user_progress
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "own progress: delete" on public.user_progress
  for delete to authenticated using (user_id = (select auth.uid()));

-- Defense in depth: also remove the table privileges themselves.
revoke all on public.sheets, public.topics, public.questions, public.user_progress from anon, authenticated;
grant select on public.sheets, public.topics, public.questions to anon, authenticated;
grant select, insert, update, delete on public.user_progress to authenticated;
