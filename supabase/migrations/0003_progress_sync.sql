-- Private tracking. Run once in the Supabase SQL editor.
create table public.student_question_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  url text not null check (url like 'https://%' and length(url) <= 300),
  title text not null check (length(title) between 1 and 200),
  platform text not null check (platform in ('leetcode', 'geeksforgeeks', 'code360')),
  status text not null check (status in ('solved', 'attempted', 'revision')),
  sheets text[] not null default '{}',
  completion_source text not null default 'manual' check (completion_source in ('manual', 'sync')),
  solved_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, url)
);
alter table public.student_question_progress enable row level security;
create policy "read own" on public.student_question_progress for select using (auth.uid() = user_id);
-- Browsers can only write manual rows; 'sync' is reserved for a future server.
create policy "add own" on public.student_question_progress for insert
  with check (auth.uid() = user_id and completion_source = 'manual');
create policy "edit own" on public.student_question_progress for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id and completion_source = 'manual');
create policy "delete own" on public.student_question_progress for delete using (auth.uid() = user_id);

-- No insert/update policy: only a server may record a real connection.
create table public.coding_platform_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  platform text not null,
  external_username text,
  connection_status text not null,
  last_synced_at timestamptz,
  unique (user_id, platform)
);
alter table public.coding_platform_connections enable row level security;
create policy "read own connections" on public.coding_platform_connections
  for select using (auth.uid() = user_id);
