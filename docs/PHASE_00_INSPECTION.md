# AGNEX DSA Arena — Phase 0 Inspection & Documentation (v0.6)

- **Phase:** 0 — Existing Project Inspection
- **Date:** 2026-12-24
- **Baseline Archive:** `f:\AGNEX.zip` (`41,601,276` bytes, SHA-256 `07D600B89414DA6CB03AAAC542D1DFD1FF28695184C8E223BCB13A8718A09AF3`) — preserved untouched
- **Development Copy:** `AGNEX_dev`
- **Previous Documentation Baseline:** AGNEX Project Documentation v0.5
- **Updated Milestone:** v0.6 (Phase 0 Inspection)

---

## 1. Architecture Overview

| Layer | Technology / Details |
| --- | --- |
| Framework | React `^19.3.1`, TypeScript `~6.0.3`, Vite `^8.4.3` |
| Routing | `react-router-dom` `^7.18.8` (`BrowserRouter` in `src/main.tsx`) |
| Backend / Auth | `@supabase/supabase-js` `^2.120.1` (PKCE flow, optional when env vars are set) |
| Fonts | Bundled locally via `@fontsource-variable/inter`, `space-grotesk`, `jetbrains-mono` |
| Styling | Custom CSS with CSS custom properties in `src/index.css` (dark default + `data-theme="light"`) |
| Testing | Vitest `^5.1.2` (`npm test`) |
| Linting | ESLint `^10.17.0` (`npm run lint`) |
| CI / Hosting | GitHub Actions (`.github/workflows/ci.yml`), Vercel (`vercel.json` with strict CSP) |
| Node Requirement | `>=22.18` |

### Design Tokens (`src/index.css`)
- **Surfaces (dark):** `--bg: #070a14`, `--bg-raised: #0a0f1d`, `--surface: #0e1526`, `--surface-2: #121b30`, `--track: #18223b`
- **Borders:** `--border: #1d2845`, `--border-strong: #2c3a5e`
- **Text:** `--text-strong: #fff`, `--text: #eaf0ff`, `--text-soft: #c3cee6`, `--muted: #8b9bbd`
- **Brand:** `--accent-deep: #4f46e5`, `--accent: #6366f1`, `--accent-strong: #818cf8`, `--cyan: #22d3ee`
- **Difficulty:** `--easy-text: #34d399`, `--medium-text: #fbbf24`, `--hard-text: #fb7185`
- **Semantic:** `--success-text`, `--warn-text`, `--error-text`, syntax highlight tokens (`--syntax-keyword`, `--syntax-function`, `--syntax-number`, `--syntax-comment`)
- **Layout:** `--gutter: 9%` (`20px` <= 768px, `16px` <= 400px), `--header-height: 72px`
- **Light theme:** Full token override under `:root[data-theme='light']`

### Active Routes (`src/App.tsx`)
- `/` → `HomePage`
- `/sheets` → `SheetsPage` (5 external directory cards)
- `/sheets/*` → redirects to `/sheets`
- `/dashboard` → `DashboardPage` (manual external URL tracker via `src/tracker/useEntries.ts`)
- `/login`, `/signup` → `AuthPage`
- `/forgot-password` → `ForgotPasswordPage`
- `/reset-password` → `ResetPasswordPage`
- `/account` → `AccountPage` (wrapped in `RequireAuth`)
- `*` → `NotFoundPage`

### Existing Working Features
- Branded landing page with hero code panel, theme toggle (dark/light persisted), skip link, and error boundary.
- External DSA sheets directory (`src/data/sheets.ts`: Striver A2Z, Striver 180, Love Babbar 450, NeetCode 150, Apna College).
- Manual progress tracker (`src/tracker/`) with URL normalization (LeetCode, GeeksforGeeks, Code360), localStorage guest mode, optional Supabase sync (`0003_progress_sync.sql`), 12-week heatmap, and sheet progress rings.
- Optional Supabase email authentication with PKCE flow.

---

## 2. Git Status Snapshot

- **Branch:** `master`
- **Recent commits:**
  - `9e08b14` — Build initial AGNEX landing page
  - `8f19459` — Initial commit: Set up AGNEX project
- **Modified tracked files (9):** `README.md`, `index.html`, `package-lock.json`, `package.json`, `public/favicon.svg`, `src/App.css`, `src/App.tsx`, `src/index.css`, `src/main.tsx`
- **Untracked paths:** `.env.example`, `.github/`, `content/`, `docs/`, `mobile-320*.png`, `tablet-768.png`, `public/robots.txt`, `scripts/`, `src/App.css.responsive-backup`, `src/auth/`, `src/components/`, `src/data/`, `src/guest/`, `src/hooks/`, `src/lib/`, `src/notes/`, `src/pages/`, `src/progress/`, `src/styles/`, `src/tracker/`, `src/types/`, `src/utils/`, `supabase/`, `vercel.json`

---

## 3. Baseline Verification Results (Unmodified Code)

| Command | Result | Details |
| --- | --- | --- |
| `npm run lint` | **PASS** (exit 0) | No ESLint errors |
| `npm test` | **FAIL** (exit 1) | 9 test files passed, **5 failed** (7 failed / 115 passed / 122 total) |
| `npm run build` (`tsc -b && vite build`) | **FAIL** (exit 2) | **46 TypeScript errors** (`tsc -b` stops before `vite build`) |

### Root Cause of Build & Test Failures
A partial prior refactor simplified `src/types/sheet.ts` (keeping only `SheetResource`) and `src/data/sheets.ts` (keeping only the 5-item `SHEETS` directory array), while leaving older question-sheet modules in `src/` that still expect `DsaSheet`, `SheetTopic`, `SheetQuestion`, `DifficultyLevel`, `DifficultyCounts`, `QuestionPlatform`, `SheetFilterId`, `SheetFilterOption`, `QuestionFilters`, `DifficultyFilterId`, `StatusFilterId`, `findSheetById`, `SAMPLE_DATA_NOTICE`, and `SAMPLE_TOTALS_NOTICE`.

### Specific Failing Suites
1. `src/utils/dashboardStats.test.ts` — `TypeError: sheet.topics is not iterable` (via `questionIndex.ts`)
2. `src/utils/questionFilters.test.ts` — `TypeError: Cannot read properties of undefined (reading 'topics')`
3. `src/data/content.test.ts` — 3 failures (`agnex-custom` missing from `SHEETS`, `sheet.topics` undefined)
4. `src/utils/sheetFilters.test.ts` — 1 failure (`sheet.categories` undefined)
5. `src/utils/sheetStats.test.ts` — 3 failures (`sheet.topics` undefined)

### Additional Issues & Observations
1. **Unwired legacy pages & providers:** `SheetDetailPage.tsx`, `TopicPage.tsx`, `ProgressProvider.tsx`, `NotesProvider.tsx`, `GuestDataBanner.tsx` (also references missing `progress.addGuestProgress` and `notes.addGuestNotes`), `DifficultyBreakdown.tsx`, `QuestionRow.tsx`, `SheetFilters.tsx`.
2. **Legacy SQL migrations:** `0001_init.sql` (`sheets`, `topics`, `questions`, `user_progress`) and `0002_notes.sql` (`user_notes`) are unused by the active app, which only uses `0003_progress_sync.sql` (`student_question_progress`, `coding_platform_connections`).
3. **Missing script:** `docs/CONTENT_GUIDE.md` and `scripts/generate-seed.mjs` reference `npm run seed:generate`, which is absent from `package.json`.
4. **Secret file in input archive:** Original `AGNEX.zip` contained `.env.local` (not read; excluded from all exported phase ZIPs).
5. **Root clutter / backup files:** `mobile-320.png`, `mobile-320-updated.png`, `mobile-320-final-test.png`, `tablet-768.png`, `src/App.css.responsive-backup`.
6. **Doc numbering gap:** `docs/SUPABASE_SETUP.md` jumps from section `## 1.` to `## 3.`.
7. **CSP constraints (`vercel.json`):** `script-src 'self'` and `connect-src 'self' https://*.supabase.co` will require explicit updates when adding Monaco Editor workers (if needed) or an external judge API.

---

## 4. Phased Development Plan (Preserving Existing Features)

Existing `/`, `/sheets`, `/dashboard`, and auth flows stay intact while building the new **AGNEX DSA Arena** under `/arena/*`:

- **Phase 1 — DSA Arena Foundation (`AGNEX_Phase_01.zip`):**
  - Cleanly fix/isolate legacy typecheck & test breakage (restoring green `lint`, `test`, and `build` without discarding existing features).
  - Add `/arena` routes, responsive Arena layout (desktop sidebar, tablet/mobile drawer), landing view, overview dashboard layout, topic categories, difficulty filters, question search, question list, and progress overview layout using existing AGNEX design tokens.
- **Phase 2 — Complete DSA Sheets (`AGNEX_Phase_02.zip`):**
  - Structured, original data model for all 24 DSA categories with intro, learning objectives, beginner/intermediate/advanced tiers, completion status, related questions, and revision recommendations, extensible without editing UI code.
- **Phase 3 — Original Question Bank (`AGNEX_Phase_03.zip`):**
  - Original AGNEX problems (`AGX-ARR-001`, etc.) with validated statements, I/O, constraints, examples, hints, editorials, complexities, tags, and clean public/private data separation (no hidden tests or reference solutions in frontend bundles).
- **Phase 4 — Individual Problem Page (`AGNEX_Phase_04.zip`):**
  - `/arena/problems/:slug` with resizable desktop split panes, mobile Problem/Code tabs, hints, editorial, related questions, and clearly labeled Run/Submit placeholders.
- **Phase 5 — Code Editor & Language Support (`AGNEX_Phase_05.zip`):**
  - Java, C++, Python, JavaScript syntax highlighting, starter code, editor themes, font size controls, reset, copy, and local code persistence (no fake execution).
- **Phase 6 — Student Accounts & Progress Architecture (`AGNEX_Phase_06.zip`):**
  - Auth-backed student profile, bookmarks, personal notes, attempt history, manual vs. attempted vs. judge-verified separation, and RLS-protected Supabase migrations.
- **Phase 7 — DSA Dashboard & Analytics (`AGNEX_Phase_07.zip`):**
  - Real computed stats (total, solved, Easy/Medium/Hard, topic completion, daily activity, streak, heatmap, bookmarks, recent activity, continue learning, revision recommendations).
- **Phase 8 — Secure Online Judge Integration (`AGNEX_Phase_08.zip`):**
  - Server-side isolated judge integration architecture (rate limits, time/memory limits, hidden tests server-side only, submission history). Requires user-chosen/configured external judge endpoint or self-hosted sandbox for live execution.
- **Phase 9 — Admin Question Management (`AGNEX_Phase_09.zip`):**
  - Role-gated admin UI for CRUD, publish/archive, examples, hidden test cases, reference solutions, validation, and JSON import/export.
- **Phase 10 — Final Testing & Optimization (`AGNEX_Phase_10_Final.zip`):**
  - Full lint, typecheck, unit tests, build, security review, responsive browser checks, and final documentation.

---

## 5. Files Created / Modified in Phase 0
- **Created:** `docs/PHASE_00_INSPECTION.md`
- **Modified:** None (inspection-only phase; baseline application code unchanged)
- **Dependencies Added:** None
