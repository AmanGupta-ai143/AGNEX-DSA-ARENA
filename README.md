# AGNEX

**Think. Code. Conquer.**

AGNEX is a directory of popular DSA preparation sheets. Each card links to the sheet on
its original website. AGNEX does not store or reproduce any sheet's questions.

Built with React, TypeScript and Vite. Accounts use Supabase and are optional.

## Run it locally

Requires Node.js 22.18 or newer.

    npm install
    npm run dev

Open the address Vite prints (normally http://localhost:5173).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run lint` | Check code style and common mistakes |
| `npm test` | Run the unit tests |

Before committing, run `npm run lint`, `npm test` and `npm run build`.

## Editing the directory

Sheet names, creators, counts and links are in `src/data/sheets.ts`. A `null` count or
link is a placeholder for something not yet verified.

## Guides

- [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md): turn on accounts
- [docs/DEPLOY.md](docs/DEPLOY.md): put the site online on Vercel
