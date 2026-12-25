# Deploying to Vercel

1. Push the project to a GitHub repository (the `.env.local` file is ignored by git).
2. On https://vercel.com choose **Add New > Project**, import the repository, and keep the
   detected Vite settings (build command `npm run build`, output folder `dist`).
3. Before deploying, open **Settings > Environment Variables** and add, for Production
   and Preview:

       VITE_SUPABASE_URL
       VITE_SUPABASE_ANON_KEY

   Use the values from your Supabase project (see SUPABASE_SETUP.md). Without them the
   site deploys fine but accounts stay switched off.
4. Deploy. Then in Supabase **Authentication > URL Configuration** set the Site URL to
   your Vercel address and add its `/login` and `/reset-password` pages as Redirect URLs.
5. Open the live site and test: sign up, confirm the email, log in, and open each sheet link.

`vercel.json` already contains:

- a rewrite so addresses like `/sheets` work on refresh;
- security headers, including a Content-Security-Policy that only allows the site's own
  files and connections to `*.supabase.co`;
- long-term caching for the built assets.

If you later add a service that needs another origin (analytics, a CDN), add it to the
`Content-Security-Policy` in `vercel.json`, or the browser will block it.

## Before sharing the link widely

- Connect your own email provider in Supabase (the built-in one is for testing only).
- Recheck the sheet counts and links in `src/data/sheets.ts`.
