-- Hidden tests for the judge. No policies on purpose: only the server (service role) can read them.
create table if not exists public.arena_test_cases (
  id          bigint generated always as identity primary key,
  question_id text not null,
  input       text not null,
  expected    text not null,
  is_sample   boolean not null default false
);
create index if not exists arena_test_cases_q_idx on public.arena_test_cases (question_id, id);
alter table public.arena_test_cases enable row level security;
revoke all on public.arena_test_cases from anon, authenticated;
