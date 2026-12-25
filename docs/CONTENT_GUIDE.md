# Adding real questions

Every sheet topic is either **placeholder** (generated rows with no link) or **curated**
(real questions from `content/curated-questions.json`). At the moment only the
**AGNEX Custom Sheet** is curated: 55 well-known LeetCode problems across 7 topics.

## Add or edit questions

1. Open `content/curated-questions.json`.
2. Find the key `sheetId/topicId` (for example `agnex-custom/trees`) or add a new one.
   Sheet and topic ids are in `src/data/sheets.ts`.
3. Add entries in this shape:

       { "title": "Two Sum", "difficulty": "easy", "platform": "leetcode",
         "url": "https://leetcode.com/problems/two-sum/" }

   - `difficulty` is `easy`, `medium` or `hard`.
   - `platform` is `leetcode` or `geeksforgeeks`, and the link must be on that site.
   - Store only the short title and the link. Never paste problem statements or solutions.
4. Run `npm test`. It checks that the sheet and topic exist, difficulties and platforms
   are valid, every link passes the safety check and matches its platform, and there are
   no duplicate titles or links. Fix anything it reports.
5. Run `npm run seed:generate` and commit the updated `supabase/seed.sql`.
6. Run the new `supabase/seed.sql` in the Supabase SQL editor. It is safe to run again
   and again: it updates what changed and keeps users' progress. If you delete a question,
   its saved progress is deleted with it.

When a topic is curated, its numbers on the sheet pages come from the list automatically.
Order in the file is the order shown.

## Check the links yourself

The 55 AGNEX links were written from knowledge of standard LeetCode problems, but they
could not be opened while building this project. Click through a sample (or all of them)
before launch, and fix any title or address that has changed.

## About the other five sheets

Love Babbar 450, Striver A2Z, Striver SDE Sheet, NeetCode 150 and the Apna College DSA Sheet are lists put together by
other people. Their topics are placeholders for now. Problem titles and links are facts, but
a creator's chosen selection and ordering is their work. Before filling these in, check each
creator's terms, credit them clearly on the sheet page, and consider asking permission.
This is not legal advice. A safe alternative is to build your own sheets in the AGNEX
Custom style.
