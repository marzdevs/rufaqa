# Rufaqa

**Read, understand and reflect on the Quran together.**

*Rufaqa* means "companions" (plural of *rafiq*). It is for a small, private circle of friends who read the same daily portion of the Quran. Everyone can see where each friend stopped, read one ayah at a time with its translation and tafsir, and leave reflections on the verses for the circle.

Built for **BuildGood, the Ramadan Global Buildathon** (Quran track), December 2026.

## Try it

- **Live app:** https://rufaqa.vercel.app
- **No sign-in needed.** Type your name and tap **Try the demo circle**.
- Best on a phone. On a laptop the app shows as a phone-width column.

The demo circle ("Sisters' circle") is seeded with four simulated members (Aisha, Sara, Huda and Noor) at different points in today's portion, plus a few reflections. A small scheduled job keeps Huda "reading now" so the live features are visible at any time of day. Everything you do in the demo is real: your spot, your reflections and your Benefited marks are saved for the circle.

## What makes it different

1. **A shared reading track.** Today's portion (Al-Mulk 67:1–15) is drawn as a track, and each friend's initial sits where they stopped. "Continue from 67:5" takes you straight back to your place.
2. **Reflections pinned to each ayah.** Tap **Reflect** on any ayah and share it with your circle. Friends see "2 friends reflected here" on that ayah, and every reflection also shows in **Circle talk**, where people can mark it **Benefited**.
3. **"Reading with you", right now.** If a friend is reading at the same time, you see "Huda is reading with you" in the reader and "Reading now" on the circle home.

Also included:

- **Journal.** Notes linked to an ayah, or free notes, with search and filters. Private by default, or shared with your circle.
- **My day (private).** Five daily prayers, tahajjud and a du'a list.
- **Iftar to suhoor (private).** Water glasses, meal habits and a morning check-in, with a simple insight based only on the days you recorded. Habits only: no calories, no weight.

What Rufaqa deliberately does **not** do: no global leaderboards, no points or streak pressure, no live audio or video, and no AI answers about verses. Prayers, tahajjud, du'a and meals are never shown to the circle.

## How it uses the Quran Foundation API

All Quran text, translation and tafsir in Rufaqa comes **only** from the [Quran Foundation](https://quran.foundation) Content API, and every passage is shown with its citation (surah:ayah and the translation or tafsir name). No Quran text or explanation is written by AI.

| What | Endpoint | Used for |
|---|---|---|
| App access token | `POST /oauth2/token` (client credentials) | Server-side authentication, token cached until it expires |
| Portion verses | `GET /content/api/v4/verses/by_chapter/67` with `fields=text_uthmani`, `translations=20` | Uthmani Arabic and Saheeh International for the reader |
| Surah info | `GET /content/api/v4/chapters/67` | Surah name in the reader |
| Tafsir | `GET /content/api/v4/tafsirs/169/by_ayah/{key}` | Ibn Kathir (Abridged), loaded when you open the Tafsir tab |

The Quran Foundation client secret never reaches the browser. All calls go through server code (`src/lib/quran.js`, `/read`, `/api/tafsir`), and the results are cached because the text never changes.

## Privacy

- **No accounts, no email.** Each device gets an anonymous Supabase session. Your circle only sees the name you type, your reading spot and the reflections you choose to share.
- **Circles are private.** Postgres Row Level Security means you can only read a circle's members, progress and reflections if you are a member, and you can only join with the invite code.
- **My day and Iftar to suhoor never leave your device.** They are stored in your browser's localStorage only.

## Built with

- **[Quran Foundation Content API](https://api-docs.quran.foundation)**: Quran text (Uthmani script), Saheeh International translation, Tafsir Ibn Kathir (Abridged)
- **[Next.js 16](https://nextjs.org)** (App Router) and **React 19**
- **[Tailwind CSS 4](https://tailwindcss.com)**
- **[Supabase](https://supabase.com)**: Postgres, anonymous sign-in, Row Level Security, pg_cron
- **[Vercel](https://vercel.com)**: hosting
- **Fonts** (Google Fonts, SIL Open Font License): [DM Serif Display](https://fonts.google.com/specimen/DM+Serif+Display), [Inter](https://fonts.google.com/specimen/Inter), [Amiri](https://fonts.google.com/specimen/Amiri) for Arabic
- **[Claude](https://claude.com) by Anthropic**: screen designs, and Claude Code as a pair programmer for planning, code and explanations. Claude was not used to write any Quran text, translation, tafsir or religious explanation in the app.

## Project structure

```
src/lib/quran.js            Quran Foundation API client (server only)
src/lib/supabase.js         Supabase browser client and anonymous sign-in
src/lib/circle.js           Circles, members, progress, reflections, journal
src/app/page.js             Welcome screen or Circle home
src/app/read/               Focused reader, Reflect screen
src/app/talk/               Circle talk
src/app/journal/            Journal
src/app/my-day/             My day (private)
src/app/iftar-to-suhoor/    Iftar to suhoor (private)
supabase/                   Database schema, policies and demo data
scripts/seed-demo.mjs       Creates the demo circle
```

## Run it yourself

1. Install [Node.js](https://nodejs.org) 20 or newer, then run `npm install`.
2. Create a Backend/server app in the [Quran Foundation Developer Console](https://dev-console.quran.foundation/projects).
3. Create a free [Supabase](https://supabase.com) project. In **SQL Editor**, run these files in order:
   1. `supabase/schema.sql`
   2. `supabase/02_reflections.sql`
4. In Supabase, turn on **Authentication → Sign In / Providers → Allow anonymous sign-ins**.
5. Copy `.env.example` to `.env.local` and fill in:
   - `QF_CLIENT_ID`, `QF_CLIENT_SECRET`, `QF_ENV=production` (server only)
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the publishable key)
6. Run `npm run dev` and open http://localhost:3000.
7. Optional, for the demo circle:
   1. Run `node --env-file=.env.local scripts/seed-demo.mjs` and run the SQL line it prints.
   2. Run `supabase/demo-reflections.sql` and `supabase/03_demo_keep_alive.sql` in the SQL Editor.

To deploy, import the repository at [vercel.com](https://vercel.com) and add the same environment variables.

## License and content

The code in this repository is the author's own work for BuildGood 2026. Quran text, translations and tafsir belong to their respective sources and are served through the Quran Foundation API under its terms.
