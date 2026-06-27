# PrepTrack

Structured technical interview prep for software engineers targeting Singapore tech companies. Log your LeetCode grind, run AI mock interviews in the real style of each company, and get an honest readiness score that tells you when you are ready to apply.

## What is inside

- **Problem log** with difficulty, topics, status, time taken, a Monaco solution editor and AI feedback on your code
- **AI mock interviews** that simulate Grab, Shopee, GovTech, ByteDance and DBS style rounds, then grade you on communication and approach
- **Readiness score**, a deterministic 0 to 100 number built from volume, clean-solve quality, topic coverage and mock performance, with the exact gaps to close
- **Study plan**, a week-by-week plan generated from your real logged progress and target companies
- **Company guides**, an honest breakdown of how each company runs its loop
- **Streak calendar**, a GitHub-style contribution graph to drive the daily habit

## Tech stack

- Next.js 14 (App Router) and TypeScript in strict mode
- Supabase (Postgres with row level security) and Supabase Auth (magic link)
- Claude for mock interviews, solution feedback and study plan generation
- Monaco editor for writing solutions, Tailwind CSS for styling
- Deployed on Vercel

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the env file and fill it in:

   ```bash
   cp .env.local.example .env.local
   ```

   You need a Supabase project (URL, anon key, service role key), an Anthropic API key, and your app URL.

3. Run the database migration in the Supabase SQL editor:

   ```
   supabase/migrations/001_initial_schema.sql
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

## Project layout

- `app/` routes, grouped into `(auth)`, `(app)` and `api`
- `components/` UI grouped by feature: `dashboard`, `problems`, `mock`, `companies`, `plan`, `settings`, `layout`
- `lib/` the non-UI core: Supabase clients, Claude integrations, the readiness algorithm, stats aggregation and curated company data
- `supabase/migrations/` the schema

## Notes and scope

- No LeetCode integration, there is no public API, so problems are logged manually
- The Monaco editor is for writing solutions, not running them, there is no code execution or judging
- The readiness score never touches an LLM, it is fully deterministic and lives in `lib/readiness/calculate-score.ts`
