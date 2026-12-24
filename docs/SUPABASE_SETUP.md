# Switching on accounts (Supabase)

AGNEX works without this. Accounts cover sign up, log in and password reset only, so no
database tables are needed.

The files in `supabase/migrations/` belong to the earlier progress and notes features. They
are kept so an existing database stays documented; nothing in the site reads those tables now.

## 1. Create the project

Go to https://supabase.com, create a project, and wait for it to finish setting up.

## 3. Configure sign-in

In **Authentication**:

- **Providers > Email**: keep it enabled. Leaving "Confirm email" on is recommended.
  New users then confirm their address before they can log in.
- **URL Configuration**: set **Site URL** to your live address (for example your
  Vercel URL). Under **Redirect URLs** add all of these (swap in your real domain):
  `http://localhost:5173/login`, `http://localhost:5173/reset-password`,
  `https://your-site.vercel.app/login` and `https://your-site.vercel.app/reset-password`.
  The confirmation and password-reset emails only work for addresses on this list.
- **Email Templates**: leave the defaults. AGNEX uses the PKCE flow, so the default
  links (which use `{{ .ConfirmationURL }}`) carry a one-time code. If you customise
  a template, keep that variable.
- Supabase's built-in email sender is rate limited and meant for testing. Before
  real users arrive, connect your own SMTP provider under **Project Settings > Auth**.

## 4. Give the app its two public settings

In **Project Settings > API** copy the **Project URL** and the **anon public** key.

Create a file named `.env.local` in the project root (next to `package.json`):

    VITE_SUPABASE_URL=https://your-project-ref.supabase.co
    VITE_SUPABASE_ANON_KEY=your-anon-public-key

Then restart `npm run dev`. The navbar now shows **Log in** and **Sign up**.

For your live site, add the same two variables in your hosting provider's
environment settings (on Vercel: Project > Settings > Environment Variables) and redeploy.

## Progress tracking

Run `supabase/migrations/0003_progress_sync.sql` once in the SQL Editor. Without it, signed-in
students cannot load or save progress. Signed-out progress stays in the browser until the
student chooses "Add to my account" after logging in. No platform has automatic sync; all entries are manual.
