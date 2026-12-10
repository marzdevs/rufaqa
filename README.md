# Rufaqa

Read the Quran together in a small private circle: everyone reads the same daily portion, sees where each friend stopped, and reflects on the verses together.

Built for **BuildGood, the Ramadan Global Buildathon** (Quran track), December 2026.

## Try it
- Live app: _add your Vercel link here_
- No sign-in needed. Tap **Try the demo circle**.

## Run it locally
1. Install [Node.js](https://nodejs.org) (version 20 or newer).
2. In this folder, run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in your Quran Foundation and Supabase keys.
4. Run `npm run dev` and open http://localhost:3000.
5. Check the API: http://localhost:3000/api/verse?key=67:1 should return a verse as JSON.

## Set up Supabase
1. Create a free project at https://supabase.com.
2. Open **SQL Editor**, paste `supabase/schema.sql`, and run it.
3. Turn on **Authentication → Sign In / Providers → Allow anonymous sign-ins**.
4. Copy the project URL and anon key into `.env.local`.

## Deploy
Push to GitHub, import the repo at https://vercel.com, and add the same environment variables in the Vercel project settings.

## Built with
- Quran Foundation Content API (Quran text, translations, tafsir, audio)
- Next.js and Tailwind CSS
- Supabase (database, anonymous sign-in, row level security)
- Vercel (hosting)
- Claude (planning, design and coding help)
