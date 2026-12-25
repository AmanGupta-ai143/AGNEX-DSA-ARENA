# AGNEX DSA Arena — Data & Security Architecture (Phase 3)

This document defines the strict boundary between **public frontend metadata** and **private server-only judge/editorial assets**.

## 1. Public vs. Private Entity Separation

| Entity | Exposure | Storage Target | Notes |
| --- | --- | --- | --- |
| `dsa_topics` | Public read | `src/arena/arenaData.ts` (Phase 2/3) → Supabase table (Phase 7) | 18 categories (`01`–`18`), 12 roadmap stages |
| `dsa_questions` (public fields) | Public read | `src/arena/data/publicQuestions.ts` (sample preview) → Supabase table | Title, slug, description, constraints, I/O format, public examples, starter code, tags, complexity |
| `question_examples` | Public read | Embedded in `ArenaPublicQuestion.examples` → separate table in DB | Sample cases only (`is_hidden = false`) |
| `question_test_cases` | **Private / Judge only** | Server-side only (never in `src/`) | Hidden test cases used exclusively by the isolated judge proxy (Phase 8) |
| `question_reference_solutions` | **Private / Admin only** | Server-side only (never in `src/`) | Verified reference solutions in Java, C++, Python |
| `question_hints` | **Opt-in authenticated API** | Server-side only (never in `src/`) | Returned individually only when the student requests a hint |
| `question_editorials` | **Opt-in authenticated API** | Server-side only (never in `src/`) | Returned only after the student chooses to view the editorial |
| `dsa_student_progress` | Private (RLS per `auth.uid()`) | Phase 6/7 (new prefix to avoid collision with existing `student_question_progress`) | Tracks `not_started`, `attempted`, `solved`, `needs_revision`, and `completion_source` (`manual` vs `verified_judge`) |
| `dsa_student_submissions` | Private (RLS per `auth.uid()`) | Phase 7/8 | Verdict, runtime, memory, language, code snapshot |
| `dsa_student_bookmarks` | Private (RLS per `auth.uid()`) | Phase 6/7 | Per-student bookmarked question IDs |
| `dsa_student_notes` | Private (RLS per `auth.uid()`) | Phase 6/7 | Private revision notes per question |

> **Table collision warning:** Existing migration `supabase/migrations/0003_progress_sync.sql` already uses `public.student_question_progress` for the external sheet URL tracker at `/dashboard`. DSA Arena must prefix its tables with `dsa_`.

## 2. Frontend Bundle Enforcement

- `src/arena/types.ts` defines `ArenaPublicQuestion` without any private fields.
- `src/arena/data/questionFilters.test.ts` asserts that no object in `PUBLIC_ARENA_QUESTIONS` contains forbidden keys (`hiddenTestCases`, `testCases`, `referenceSolutions`, `referenceSolution`, `answerKey`, `hints`, `editorial`).
- Phase 3 currently includes **6 original sample preview problems** to validate the schema, filtering, and split-pane solver. Batch 1 (50 verified problems tested against an isolated judge) is scheduled for Phase 5.

## 3. Code Execution Boundary (Phase 8)

- User code must **never** execute inside the main application server or browser.
- `Run Code` and `Submit` remain disabled in Phase 4 until an isolated execution service (e.g., Judge0 behind an authenticated Edge Function / backend proxy) is configured with:
  - Time & memory limits
  - Per-user concurrency & rate limits
  - Hidden test-case evaluation strictly server-side
  - Output normalization & exact diffing
  - Zero privileged keys in frontend environment variables
