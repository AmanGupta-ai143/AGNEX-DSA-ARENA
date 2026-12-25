# AGNEX DSA Arena — Phase 4 Individual Problem Page (v0.9)

- **Phase:** 4 — Individual Problem Page (`/arena/problems/:slug`)
- **Date:** 2026-12-24
- **Previous Milestone:** v0.8 (`AGNEX_Phase_02.zip`)
- **Output Archive:** `AGNEX_Phase_04.zip`
- **Original Baseline Preserved:** Original `AGNEX.zip` and all prior phase ZIPs untouched

---

## 1. Features Implemented

- **Dedicated Problem Workspace Route (`/arena/problems/:slug`):**
  - Implemented `src/pages/arena/ArenaProblemDetailPage.tsx` with clean key-based remounting (`ArenaProblemWorkspace key={question.id}`) so switching between problems cleanly resets tab/editor state without `useEffect` cascading renders.
  - Handles unknown slugs gracefully via `EmptyState` with link back to `/arena/problems`.
- **Resizable Desktop Split Panes & Mobile Tabs:**
  - Desktop (`>= 1024px`): Left problem panel and right code editor panel separated by a draggable vertical divider (`role="separator"`, pointer capture drag + keyboard `ArrowLeft`/`ArrowRight`, clamped between `32%` and `68%`).
  - Mobile & tablet (`< 1024px`): Responsive `Problem` / `Code` tab switcher (`role="tablist"`).
- **Problem Panel Sub-Tabs:**
  - **Description:** Statement, input/output formats, numbered examples with explanations, constraints, placement & pattern tags, and clickable **Related Questions** links to `/arena/problems/:slug`.
  - **Hints:** Collapsible step-by-step hints.
  - **Editorial:** Time/space complexity bar, estimated minutes, optimal approach highlight box, and full editorial explanation.
- **Code Panel & Starter Templates (`src/arena/starterCode.ts`):**
  - Supports **Java**, **C++**, **Python**, and **JavaScript** starter code templates generated per problem.
  - Editable monospace workspace with live line-number gutter, `Tab` indentation, font-size controls (`12px`–`20px`), **Reset**, **Copy** clipboard button, and browser-local draft persistence (`agnex-arena-draft-v1:<id>:<lang>`).
  - **Run (Soon)** and **Submit (Soon)** placeholders clearly inform users that execution requires the isolated online judge (Phase 8); no execution is faked.
- **Header Controls & Navigation:**
  - Breadcrumb back to `/arena/problems` and stage filter link.
  - Status cycle (`Not started` → `Attempted` → `Solved`), Bookmark (`Save`), Revision (`Revise`), and `← Prev` / `Next →` problem navigation.
  - Updated `ArenaQuestionList.tsx` titles, Related Question pills, and `ArenaHomePage.tsx` Daily Challenge button to link directly to `/arena/problems/:slug`.

---

## 2. Files Created

- `src/arena/starterCode.ts`
- `src/arena/starterCode.test.ts`
- `src/pages/arena/ArenaProblemDetailPage.tsx`
- `docs/PHASE_04_PROBLEM_PAGE.md`

## 3. Files Modified

- `src/App.tsx` — registered `/arena/problems/:slug`
- `src/components/arena/ArenaQuestionList.tsx` — linked titles, related questions, and drawer action to `/arena/problems/:slug`
- `src/pages/arena/ArenaHomePage.tsx` — linked Daily Challenge CTA directly to `/arena/problems/:slug`
- `src/styles/arena.css` — added split-pane IDE, resizer, subtabs, mobile Problem/Code tabs, and code workspace styles

## 4. Dependencies Added

- None (lightweight line-numbered editor prepared for Phase 5 Monaco/syntax-highlighting upgrade).

---

## 5. Verification Results

| Check | Result | Details |
| --- | --- | --- |
| `npm run lint` | **PASS** (exit 0) | No ESLint errors (fixed `react-hooks/set-state-in-effect` warnings cleanly) |
| `npm test` | **PASS** (exit 0) | **12 / 12** test files passed, **58 / 58** tests passed |
| `npm run build` (`tsc -b && vite build`) | **PASS** (exit 0) | `131` modules transformed in `546ms` (`dist/assets/index-ughTEzzk.js` `714.06 kB`, gzip `203.28 kB`) |
| Browser QA | **NOT RUN** | Browser subagent hit `429 RESOURCE_EXHAUSTED` quota limit on `flash` |

---

## 6. Known Limitations (Addressed in Later Phases)

- Code editor uses a styled line-numbered `<textarea>` with local draft persistence; full syntax highlighting (Monaco / CodeMirror) arrives in **Phase 5**.
- Code execution (`Run` / `Submit`) is explicitly disabled until the isolated Online Judge is integrated in **Phase 8**.
- Remaining `133` roadmap questions (from `100` to `233`), Supabase account sync (Phase 6), analytics heatmap (Phase 7), and admin CMS (Phase 9) remain scheduled.
