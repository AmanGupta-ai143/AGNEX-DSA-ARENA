-- AGNEX DSA Arena — Phase 6 Student Progress, Notes & Attempt History
-- Run once in the Supabase SQL editor AFTER 0003_progress_sync.sql.
--
-- SECURITY DESIGN:
-- 1. Every table enables Row Level Security (RLS) scoped strictly to auth.uid().
-- 2. Students may only write `verification_source = 'manual'` rows from the browser.
-- 3. `verification_source = 'judge_verified'` is reserved strictly for the future
--    server-side Online Judge (Phase 8) using the service role key.

create table if not exists public.arena_user_progress (
  user_id             uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id         text not null check (char_length(question_id) between 1 and 64),
  status              text not null default 'not_started'
                        check (status in ('not_started', 'attempted', 'solved')),
  bookmarked          boolean not null default false,
  needs_revision      boolean not null default false,
  verification_source text not null default 'manual'
                        check (verification_source in ('manual', 'judge_verified')),
  updated_at          timestamptz not null default now(),
  primary key (user_id, question_id)
);

create index if not exists arena_user_progress_user_idx
  on public.arena_user_progress (user_id, updated_at desc);

alter table public.arena_user_progress enable row level security;

create policy "arena progress: select own"
  on public.arena_user_progress for select to authenticated
  using (user_id = (select auth.uid()));

create policy "arena progress: insert own manual"
  on public.arena_user_progress for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and verification_source = 'manual'
  );

create policy "arena progress: update own manual"
  on public.arena_user_progress for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and verification_source = 'manual'
  );

create policy "arena progress: delete own"
  on public.arena_user_progress for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.arena_user_progress from anon, authenticated;
grant select, insert, update, delete on public.arena_user_progress to authenticated;

-- ---------------------------------------------------------------------
-- Per-question personal study notes (private to the student)
-- ---------------------------------------------------------------------
create table if not exists public.arena_user_notes (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id text not null check (char_length(question_id) between 1 and 64),
  body        text not null check (char_length(body) between 1 and 4000),
  updated_at  timestamptz not null default now(),
  primary key (user_id, question_id)
);

alter table public.arena_user_notes enable row level security;

create policy "arena notes: select own"
  on public.arena_user_notes for select to authenticated
  using (user_id = (select auth.uid()));

create policy "arena notes: insert own"
  on public.arena_user_notes for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "arena notes: update own"
  on public.arena_user_notes for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "arena notes: delete own"
  on public.arena_user_notes for delete to authenticated
  using (user_id = (select auth.uid()));

revoke all on public.arena_user_notes from anon, authenticated;
grant select, insert, update, delete on public.arena_user_notes to authenticated;

-- ---------------------------------------------------------------------
-- Attempt & submission history (strictly separates manual vs judge-verified)
-- ---------------------------------------------------------------------
create table if not exists public.arena_attempt_history (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id         text not null check (char_length(question_id) between 1 and 64),
  language            text not null check (language in ('java', 'cpp', 'python', 'javascript')),
  outcome             text not null check (outcome in ('attempted', 'solved_manual', 'accepted', 'rejected')),
  verification_source text not null default 'manual'
                        check (verification_source in ('manual', 'judge_verified')),
  note                text check (note is null or char_length(note) <= 500),
  created_at          timestamptz not null default now(),
  -- Prevent manual rows from claiming judge-verified outcomes.
  check (
    (verification_source = 'manual' and outcome in ('attempted', 'solved_manual'))
    or (verification_source = 'judge_verified' and outcome in ('accepted', 'rejected'))
  )
);

create index if not exists arena_attempt_history_user_q_idx
  on public.arena_attempt_history (user_id, question_id, created_at desc);

alter table public.arena_attempt_history enable row level security;

create policy "arena attempts: select own"
  on public.arena_attempt_history for select to authenticated
  using (user_id = (select auth.uid()));

-- Browser clients may ONLY append manual study attempts; accepted/rejected
-- verdicts can only be inserted by a trusted backend judge using service_role.
create policy "arena attempts: insert own manual"
  on public.arena_attempt_history for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and verification_source = 'manual'
    and outcome in ('attempted', 'solved_manual')
  );

create policy "arena attempts: delete own manual"
  on public.arena_attempt_history for delete to authenticated
  using (user_id = (select auth.uid()) and verification_source = 'manual');

revoke all on public.arena_attempt_history from anon, authenticated;
grant select, insert, delete on public.arena_attempt_history to authenticated;
