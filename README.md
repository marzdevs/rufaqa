# Rufaqa

**Read, understand and reflect on the Quran together.**

*Rufaqa* means "companions" (plural of *rafiq*). It is for a small, private circle of friends who read the Quran together, one juz at a time, each at their own pace. Everyone can see where each friend stopped and who is here right now, read one ayah at a time with its translation and tafsir, and leave reflections on the verses for the circle.

Built for **BuildGood, the Ramadan Global Buildathon** (Quran track), December 2026.

## Try it

- **Live app:** https://rufaqa.vercel.app
- **No sign-in needed.** Type your name and tap **Try the demo circle**.
- Made for phones first. On a laptop it has its own layout: a side menu and two columns.

The demo circle ("Sisters' circle") reads Juz 29 and is seeded with four simulated members: Aisha and Sara have finished Juz 29 and moved on to Juz 30, Huda is reading in Juz 29, and Noor hasn't started. Small scheduled jobs keep Huda "reading now" and Sara "here now", so the live features are visible at any time of day. Visitors are cleared from the demo 6 hours after their last activity. Sara always has an open suggestion to move the demo to Juz 30: tap **Agree** to see the circle change juz together. The demo goes back to Juz 29 about 10 minutes later. Everything you do in the demo is real: your spot, your reflections and your Benefited marks are saved for the circle.

## What makes it different

1. **A shared reading track, by juz.** The circle picks a juz to start from. The juz is drawn as a track and each friend's initial sits where they stopped; friends who have already moved on show a small "Juz 30" tag. Whoever finishes moves straight on to the next juz, with no waiting. "Where everyone is" is sorted by how far each person has read, shows "Finished Juz 29", and marks who was first to finish. Finishing a juz also posts a note in Circle talk.
2. **Reflections pinned to each ayah.** Tap **Reflect** on any ayah and share it with your circle. Friends see "2 friends reflected here" on that ayah, and every reflection also shows in **Circle talk**, where people can mark it **Benefited**.
3. **Here now.** The circle home shows who has the app open right now and what they're doing ("Huda is reading 73:7 · Sara is here"). In the reader you see "Huda is reading with you".

Also included:

- **Fully in Arabic.** One tap switches the whole app to Arabic, right to left, with Arabic tafsir (Tafsir al-Muyassar and Ibn Kathir in Arabic). The Quran text, translation and tafsir still come only from the Quran Foundation API.
- **Sign in with Quran.com (Quran ID).** Optional, on your profile, and live with real Quran.com accounts (production). Once connected, each ayah you read in Rufaqa moves your Quran.com reading session ("Continue reading" picks up where you stopped here) and is added to that day's Quran.com activity, which counts toward your Quran.com streak. When you write a reflection you can also tick "Also post to QuranReflect" (off by default) to share it there, on the same ayah, under your own Quran.com account. Your profile shows "Connected as …" with your current Quran.com streak, and one tap disconnects. Rufaqa works the same without it.
- **One-tap cheers.** Tap Cheer on a friend's row to send a kind preset message: "Masha'Allah on finishing Juz 3", "Keep going from 67:9", "Start with us, bismillah" or "I'm reading now, join me?". No free text, one of each per friend per day. A Cheers card on Circle home shows the circle's cheers, yours first.
- **Circle points.** A friendly board inside your own circle only, for this week (from Sunday) and all time: 10 points per day read, 50 per juz finished, 5 per reflection shared (up to 3 a day) and 2 per Benefited from a friend. No points per ayah. Tap a name to see how they earned theirs.
- **Read together, and a moment for each juz.** Circle home counts every juz the circle has finished ("Together you've read 47 juz", 30 = one khatm) and shows who finished a juz in the last day. Finishing a juz opens a calm "Masha'Allah" card with the last ayah you read (from the API, with citation), Continue to the next juz, and Share.
- **Your color.** When you join, you pick one of 16 colors (8 light, 8 deep). Each color belongs to one person per circle; if yours is taken you get its other shade. With your name it's how your circle sees you: on the track, avatars, reflections and the calendar. Change it any time under Settings on your profile (tap your avatar at the top of Circle home).
- **Reading calendar.** Circle home shows "This week": the last 7 days with a dot in each companion's color who read; tap a day for the full month. A month view of the circle: each day shows who read and, when you tap it, how many ayat and from where to where. Listed A to Z, with no totals race.
- **Host controls.** Whoever made the circle can remove someone who wasn't invited (they're blocked from rejoining) and make a new invite code so the old one stops working. Enforced in the database.
- **Change the juz together.** Anyone can suggest a juz; it changes when 2 people agree. Each person then chooses to move with their companions or finish their current juz first.
- **Community reflections (QuranReflect).** A Community tab on each ayah shows the most-liked public reflections on it from QuranReflect, Quran Foundation's reflection community, with the author's name, likes and a link to the original. Clearly labelled as personal reflections, not tafsir. No sign-in needed.
- **Listen to each ayah.** A play button on the ayah card plays Mishary Rashid Alafasy's recitation of that ayah (recorded audio from the Quran Foundation API).
- **Tajweed colors.** One tap in the reader colors the ayah by tajweed rule (madd in reds, ghunnah rules in greens, qalqalah in blue, silent letters in grey), with a key naming the rules in that ayah.
- **The whole Quran.** The Read tab lists all 30 juz and all 114 surahs (with search). Any of them opens in the same one-ayah-at-a-time reader with translation and tafsir.
- **Journal.** Notes linked to any ayah of the Quran (with its Arabic and translation), or free notes, with search and filters. Private by default, or shared with your circle.
- **My day (private).** Your juz progress, five daily prayers, tahajjud, a "Fasting today" switch, a dhikr counter (SubhanAllah, Alhamdulillah, Allahu akbar, 33 each, with a small buzz on each tap), water glasses and a du'a list.
- **Your stats (private).** A Day and a Week tab (Sunday to Saturday) with arrows to go back in time: ayat read and days read, prayers and tahajjud, days fasted, dhikr, water and meal habits, as thin day-by-day bars. Tap a day to open it. Reading comes from your own reading days; everything else is read from your phone.
- **Me (private).** Days read over the last 30 days, reflections shared, tafsir passages read, prayers and tahajjud.
- **Iftar to suhoor (private).** Water glasses, meal habits and a morning check-in, with a simple insight based only on the days you recorded. Habits only: no calories, no weight.

What Rufaqa deliberately does **not** do: no global leaderboards or rankings across circles, no points per ayah (reading fast never beats reading steadily), no live audio or video, and no AI answers about verses. Prayers, tahajjud, du'a and meals are never shown to the circle.

## How it uses the Quran Foundation API

All Quran text, translation and tafsir in Rufaqa comes **only** from the [Quran Foundation](https://quran.foundation) Content API, and every passage is shown with its citation (surah:ayah and the translation or tafsir name). No Quran text or explanation is written by AI.

| What | Endpoint | Used for |
|---|---|---|
| App access token | `POST /oauth2/token` (client credentials) | Server-side authentication, token cached until it expires |
| Surah list | `GET /content/api/v4/chapters` | All 114 surahs: names, Arabic names, meanings, ayah counts |
| Juz list | `GET /content/api/v4/juzs` | All 30 juz: first and last ayah, ayah counts (used to place friends on the track) |
| Quarter marks | `GET /content/api/v4/rub_el_hizbs` | The real ۞ quarter-hizb positions drawn on the reading track and reader progress |
| Juz verses | `GET /content/api/v4/verses/by_juz/{n}` with `fields=text_uthmani,text_uthmani_tajweed`, `translations=20`, `audio=7` | Uthmani Arabic, tajweed marks, Saheeh International and the ayah's recitation (Mishary Rashid Alafasy, audio files from verses.quran.com) |
| Surah verses | `GET /content/api/v4/verses/by_chapter/{n}` with the same fields | Reading a whole surah |
| One verse | `GET /content/api/v4/verses/by_key/{key}` | The ayah linked to a journal note |
| Tafsir | `GET /content/api/v4/tafsirs/{id}/by_ayah/{key}` with id 169, 16 or 14 | English: Ibn Kathir (Abridged, 169) in the Tafsir tab. Arabic option: Tafsir al-Muyassar (16) in the Meaning tab and Ibn Kathir in Arabic (14) in the Tafsir tab |
| QuranReflect | `GET /quran-reflect/v1/posts/feed` (scope `content.reflections.read`), filtered to one ayah, English, most liked | The Community tab: public reflections by Quran.com readers on that ayah, with author and a link to the original |

**Quran ID and User APIs** (optional sign-in; `src/lib/quranAuth.js`):

| What | Endpoint | Used for |
|---|---|---|
| Sign in | OAuth 2.0 authorization code flow with PKCE (`/oauth2/auth`, `/oauth2/token`), scopes `openid offline_access profile reading_session activity_day streak post` | "Sign in with Quran.com" on the profile; tokens kept in an encrypted httpOnly cookie |
| Disconnect | `POST /oauth2/revoke` | Cancels the refresh token |
| Reading session | `POST /auth/v1/reading-sessions` | Quran.com "Continue reading" follows the last ayah read in Rufaqa |
| Activity day | `POST /auth/v1/activity-days` (`type: QURAN`, ayah range, seconds) | Rufaqa reading counts on Quran.com and toward the streak |
| Streak | `GET /auth/v1/streaks/current-streak-days` | "N-day streak on Quran.com" on the profile |
| Post a reflection | `POST /quran-reflect/v1/posts` (scope `post`) with the reflection and its ayah reference | "Also post to QuranReflect" on the Reflect screen (off by default): your reflection is shared publicly on QuranReflect under your own Quran.com account |

The Quran Foundation client secret never reaches the browser. All calls go through server code (`src/lib/quran.js`, the `/read` pages, `/api/tafsir`, `/api/verse`, `/api/quran-index`), and the results are cached because the text never changes.

## Privacy

- **No accounts, no email.** Each device gets an anonymous Supabase session. Quran.com sign-in is optional; your Quran ID details are never shown to your circle. Your circle only sees the name you type, your reading spot, whether you have the app open, and the reflections you choose to share.
- **Circles are private.** Postgres Row Level Security means you can only read a circle's members, progress and reflections if you are a member, and you can only join with the invite code.
- **My day and Iftar to suhoor never leave your device.** They are stored in your browser's localStorage only.
- **Visit counts.** The site counts page views and where visitors come from with Vercel Web Analytics. It uses no cookies and collects nothing that identifies you.

## Built with

Quran data provided by Quran Foundation.

Built for **BuildGood, the Ramadan Global Buildathon** by [LaunchGood](https://www.launchgood.com), Quran track.

**Quran content (all from [Quran Foundation](https://quran.foundation))**
- **[Quran Foundation Content API](https://api-docs.quran.foundation)**: Quran text (Uthmani script) with tajweed marks, surah and juz lists, ۞ quarter (rub al-hizb) marks
- **Translation:** Saheeh International (English)
- **Tafsir:** Tafsir Ibn Kathir (Abridged, English); Tafsir al-Muyassar (Arabic); Tafsir Ibn Kathir (Arabic)
- **Recitation:** Mishary Rashid Alafasy, audio served by Quran.com (verses.quran.com)
- **[QuranReflect](https://quranreflect.com)**: public reflections by Quran.com readers in the Community tab, each with its author and a link to the original post
- **[Quran ID and User APIs](https://api-docs.quran.foundation)**: optional Sign in with Quran.com, reading sessions, activity days, streaks and posting reflections to QuranReflect

**App**
- **[Next.js 16](https://nextjs.org)** (App Router) and **[React 19](https://react.dev)**
- **[Tailwind CSS 4](https://tailwindcss.com)**
- **[Supabase](https://supabase.com)**: Postgres, anonymous sign-in, Row Level Security, pg_cron
- **[Vercel](https://vercel.com)**: hosting, deploys and Web Analytics
- **[GitHub](https://github.com)**: code

**Fonts** (Google Fonts, SIL Open Font License)
- [Reem Kufi](https://fonts.google.com/specimen/Reem+Kufi) for headings
- [Noto Sans](https://fonts.google.com/specimen/Noto+Sans) for text
- [Noto Sans Arabic](https://fonts.google.com/specimen/Noto+Sans+Arabic) for the app's words in Arabic
- [Amiri Quran](https://fonts.google.com/specimen/Amiri+Quran) for the Quran text

**Art**
- All illustrations (the dune scene, the card scenes, the My day mosque and skies) were drawn for Rufaqa as original SVG. No stock art or icon packs.

**AI tools**
- **[Claude](https://claude.com) by Anthropic**: screen designs, and Claude Code as a pair programmer for planning, code, explanations and testing. Claude also translated the app's own interface words (buttons and labels) into Arabic for the Arabic option. Claude was not used to write or translate any Quran text, translation, tafsir or religious explanation: all of that comes from Quran Foundation, with its citation.
- **[ElevenLabs](https://elevenlabs.io)**: the AI narration voice in the demo video. The video has no Quran recitation.

## Project structure

```
src/lib/quran.js            Quran Foundation API client (server only)
src/lib/supabase.js         Supabase browser client and anonymous sign-in
src/lib/circle.js           Circles, members, progress, reflections, journal
src/app/page.js             Welcome screen or Circle home
src/lib/quranIndex.js       Surah and juz map in the browser (where each friend is in a juz)
src/app/read/               The Quran (all juz and surahs), the reader, Reflect screen
src/app/talk/               Circle talk
src/app/journal/            Journal
src/app/my-day/             My day (private)
src/app/me/                 Me: your progress (private)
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
   3. `supabase/04_reflection_titles.sql`
   4. `supabase/06_presence.sql`
   5. `supabase/07_juz.sql`
   6. `supabase/08_juz_vote.sql`
   7. `supabase/10_host_controls.sql`
   8. `supabase/11_reading_days.sql`
   9. `supabase/12_member_colors.sql`
   10. `supabase/13_unique_colors.sql`
   11. `supabase/14_circle_points.sql`
   12. `supabase/15_cheers.sql`
4. In Supabase, turn on **Authentication → Sign In / Providers → Allow anonymous sign-ins**.
5. Copy `.env.example` to `.env.local` and fill in:
   - `QF_CLIENT_ID`, `QF_CLIENT_SECRET`, `QF_ENV=production` (server only)
   - Optional, for Sign in with Quran.com: `QF_AUTH_ENV` (`prelive` or `production`), `QF_AUTH_CLIENT_ID`, `QF_AUTH_CLIENT_SECRET` (each environment has its own ID and Secret: use the pair that matches `QF_AUTH_ENV`), and `QF_SESSION_SECRET` (any long random text, e.g. `openssl rand -base64 32`). In production, set `QF_AUTH_POST=on` once your app is approved for the `post` scope ("Also post to QuranReflect"); prelive always has it. In the Quran Foundation Developer Console, add `https://<your-site>/auth/quran/callback` (and `http://localhost:3000/auth/quran/callback`) as redirect URIs.
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (the publishable key)
6. Run `npm run dev` and open http://localhost:3000.
7. Optional, for the demo circle:
   1. Run `node --env-file=.env.local scripts/seed-demo.mjs` and run the SQL line it prints.
   2. Run `supabase/demo-reflections.sql`, `supabase/03_demo_keep_alive.sql` and `supabase/05_demo_visitors.sql` in the SQL Editor, then run `supabase/06_presence.sql` and `supabase/07_juz.sql` again so the demo moves to Juz 29, then `supabase/09_demo_vote.sql`, and finally `supabase/16_demo_today.sql`.

To deploy, import the repository at [vercel.com](https://vercel.com) and add the same environment variables.

## License and content

The code in this repository is the author's own work for BuildGood 2026. Quran text, translations and tafsir belong to their respective sources and are served through the Quran Foundation API under its terms.
