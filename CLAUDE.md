# Rufaqa — read, understand and reflect on the Quran together

@AGENTS.md

This file briefs Claude Code on the project. Read it fully at the start of every session.

## The name
- **Rufaqa** means "companions" (plural of rafiq): a circle of friends reading together.

## Who I am and how to help me
- I'm Marwa, a freelance web developer (React background, newer to Next.js and Supabase).
- Teach step by step. Explain the **why** before the code, and give me a clear list of what changed and in which files.
- Prefer small, working steps I can test in the browser over big rewrites.
- Don't take control of my computer's apps; ask me for screenshots when you need to see something.

## The hackathon (hard rules)
- **BuildGood, the Ramadan Global Buildathon** (LaunchGood, with Replit). Quran track, judged by Quran Foundation.
- **Deadline: Sunday Dec 13, 2026, 11:59 PM EST (10:59 PM my time, Central).** Aim to submit Sunday evening.
- Submit: a **live public link**, a **way for judges to get in** (we use no login + a "Try the demo circle" button), a **demo video ≤ 4 min**, a short note, the **GitHub link**, and the tools used.
- **Fresh project** started this week. Don't paste in old code from other projects.
- **No changes after the deadline** until winners are announced (Vercel redeploys on every push, so stop pushing).
- **No hidden instructions** aimed at the AI that screens projects, anywhere in code, README or site.
- **Quran text, translations and tafsir come only from the Quran Foundation API**, never from AI or other sites. Always show the citation (surah:ayah, translation name). Never present AI text as religious explanation or rulings.
- Credit everything in the README "Built with" section.

## Quran track judging (Quran Foundation weights)
- 30% community impact · 25% use of Quran Foundation APIs (Content API, Quran ID, user features) · 25% product quality · 20% innovation.
- Content API (or the MCP server) is **required**. Quran ID and User APIs are optional but score points.
- General BuildGood judging: Useful, Works, Clear demo, Creative, plus the track question. No points for code polish.

## What Rufaqa is
A small private circle of friends reads the Quran one juz at a time, each at their own pace (finish a juz, move straight on to the next). Everyone can see where each person stopped, read one ayah at a time with translation and tafsir, pin reflections to verses for the circle, keep a journal, and keep a private "My day" page.

**What makes it different (lead with these in the demo):**
1. The shared **reading track**: everyone's spot on today's portion (e.g. "Stopped at 67:9").
2. **Reflections pinned to each verse**, visible to your circle.
3. **"Reading with you" right now** when a friend is reading at the same time.

**What we deliberately don't do:** no global leaderboards or rankings across circles (a circle-only "Circle points" board exists: points for days read, juz finished, reflections and Benefited, never per ayah), no live audio/video (Quran Space does that), no AI answers about verses (Maani/Tazkiya do that). Prayers, tahajjud, du'a and meals are **private** and never shown to the circle.

## Stack
- **Next.js (App Router, JavaScript)** + Tailwind, deployed on **Vercel** (free).
- **Supabase** (free): Postgres, **anonymous sign-in** (`supabase.auth.signInAnonymously()`), Row Level Security.
- **Quran Foundation Content API**, called **only from server code** (`src/lib/quran.js`, API routes). The client secret must never reach the browser.
- **Quran ID** (built Dec 10): optional "Sign in with Quran.com" on the profile (`src/lib/quranAuth.js`, `/auth/quran/*`, `/api/quran-me`, `/api/quran-sync`). Syncs each read ayah to the user's Quran.com reading session and activity day. Tokens live in an encrypted httpOnly cookie; anonymous use and the demo stay login-free. Runs on **production** since Dec 11 night (production permissions granted; production Client ID/Secret in Vercel; real Quran.com accounts work). See `docs/quran-id-permissions.md`.
- Private "My day" data (prayers, tahajjud, fasting, dhikr counts, du'a, water, meals, morning check-in) lives in **localStorage** only.

## Environment variables (see `.env.example`)
- `QF_CLIENT_ID`, `QF_CLIENT_SECRET`, `QF_ENV` (`prelive` first, then `production`) — server only.
- `QF_AUTH_ENV`, `QF_AUTH_CLIENT_ID`, `QF_AUTH_CLIENT_SECRET`, `QF_SESSION_SECRET` — Quran ID sign-in, server only (production; prelive and production each have their own Client ID and Secret).
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` — safe for the browser (RLS protects the data).
- Never commit `.env.local`.

## Data model
See `supabase/schema.sql` (tables + RLS). Summary:
- `circles` (name, invite_code, juz = starting juz 1–30; portion_start/portion_end are old and unused)
- `circle_members` (circle_id, user_id, display_name)
- `progress` (user_id, circle_id, verse_key like `67:9`, juz = the juz they're on now, updated_at) — one row per member per circle
- `juz_finishes` (circle_id, user_id, juz, finished_at) — first to finish = earliest row per juz
- `circle_members.last_seen` — "Here now" = seen in the last 2 minutes (`touch_presence()` once a minute)
- `reflections` (circle_id, user_id, verse_key, body)
- `cheers` (circle_id, from_user, to_user, kind `finish` | `keep` | `start` | `join`, detail, day) — preset messages only, sent through `send_cheer()`; one per kind per friend per day
- `journal_entries` (user_id, circle_id nullable, verse_key nullable, title, body, visibility `private` | `circle`)
- "Reading now" = a member whose `progress.updated_at` is within the last 5 minutes.

## Screens (designs: https://claude.ai/artifact/Mx2V9639BGvRdYcqkAFHUP — "Rufaqa (read together)" page)
1. **Circle home** — circle name + avatars + Invite; teal hero card with today's portion and a reading track showing each member's initial at their spot; "Continue from 67:10"; "Where everyone is" list (stopping point, x/15, Finished / Reading / Reading now / Not started).
2. **Focused reading** — one ayah per card, Meaning / Tafsir tabs, Arabic + translation + citation, "2 friends reflected here", bookmark, Reflect, big "Read · next ayah" button that updates progress.
3. **Reflect** — prompt from the verse, text box, visibility (Just me / My circle / QuranReflect group later).
4. **Circle talk** — today's reflections from the circle, "Benefited" and reply.
5. **My day (private)** — 5 prayers, tahajjud toggle, du'a list, link to Iftar to suhoor.
6. **Progress** — days read, reflections, 30-day grid, circle journey, private prayer count.
7. **Iftar to suhoor (private)** — 8 water glasses, meal checklist, morning check-in (Tired / Okay / Energized), simple insight. Habits only: no calories or weight.
9. **Your stats (private)** — `/stats`, Day and Week tabs, from your own `reading_days` rows plus My day's localStorage. No pages read (cut for time), no calories or weight.
8. **Journal** — entries list with search and filters, New entry (free notes or verse-linked).
- Plus a first screen: enter your name → create a circle, join with a code, or **Try the demo circle**.

## Design tokens (three themes; "dawn" is current, Dec 11)
- Colors are CSS variables in `src/app/globals.css`, with two themes. Pick one with `THEME` in `src/app/layout.js` (sets `data-theme` on `<html>`). Never hardcode hex in components; use the tokens (avatar pastels, water blues and the drawings inside `src/app/CardArt.js` are the only exceptions).
- **dawn** (current, "Dunes at dawn"): background `#F5F8FC`, white cards, ink `#1D2B3A`, lagoon blue `#1F5F8B` (main), apricot `#E8955A` (progress), rose `#D46A8C` (reflections), presence `#2FA58C`. Scene tokens `--sky`, `--moon`, `--dune1..3`, `--palm`, `--pattern` (set in every theme).
- **night** (previous): background `#EDF0F6`, cards `#FAFBFD`, ink `#16213A`, night blue `#22386A` (main), sea glass `#4FB3A1` (progress, markers), rose `#C0587A` (Reflect and friends' reflections), presence `#2E9C88`.
- **mushaf** (previous): stone paper `#F1F0E8`, cards `#FBFAF5`, ink `#13261F`, mushaf green `#1E5245`, gold leaf `#B8913A`, lapis `#2F4C8A`.
- Token names are roles, kept from the first design: `teal` = main color, `gold` = progress, `lapis` = reflections, `live` = presence, `coral` = errors, `sand` = page background; plus `card`, `body`, `muted`, `subtle`, `faint`, `line`, `chip` and `-soft`/`-line`/`-ink` tints.
- Headings: **Reem Kufi** (semibold, sentence case, no all-caps labels). Body: **Noto Sans**. Arabic: **Amiri Quran**, `dir="rtl"`.
- Deep illustrated cards on Circle home (Dec 11): vote, Here now, khatm, cheers, Circle talk, This week, Circle points and Where everyone is each have a deep color (`--vote`, `--here`, `--khatm`, `--cheers`, `--talk`, `--week`, `--points`, `--everyone` + `-sub` text tints) with white text and an original flat scene from `CardArt.js` (no people or faces).
- Signature marks: the reading track is a dotted path through a dune scene under an arch (`src/app/DuneScene.js`, original SVG drawn for Rufaqa) with friends' initials on it; a small dune band (lagoon sky, sand, palm) with the surah and ayah at the top of the ayah card, and the Arabic in a soft arch frame on warm mushaf paper (`--paper`); the juz's real ۞ quarter marks (from `/rub_el_hizbs`) as small dots on the track and as ۞ in the reader progress; the scene's sky follows local time (fajr, day, evening, night; `[data-sky]` in globals.css) with gentle motion (twinkle, palm sway, path draw-in, a presence ring for "reading now"), all off with Reduce motion; the end-of-ayah medallion with Arabic-Indic numerals in the reader; the hero card is the arch itself, with its details on the front dune's color (follows the sky; `--sceneink`/`--scenesub` for text).
- Buttons have 12px corners (`rounded-xl`); cards 14–20px; min touch target 44px. Mobile-first; on desktop, center a ~430px column.
- No emoji, no gradient washes, no 3D gems. Calm and flat; depth comes from flat light and shadow faces (the My day mosque). One exception (Dec 11): the small prayer sky windows on My day use a soft gradient sheen.

## Build plan (stop wherever time runs out; each step leaves a working app)
1. **Wed night:** Next.js app runs, deployed to Vercel, `/api/verse` returns one verse from the Content API (prelive).
2. **Thu:** focused reader for a portion (e.g. Al-Mulk 67:1–15): Arabic, translation, tafsir tab, next/previous.
3. **Fri:** Supabase: anonymous sign-in with a name, create/join circle by invite code, save progress, Circle home with reading track.
4. **Sat:** reflections on verses, journal, circle talk. Quran ID if Friday finished cleanly.
5. **Sun:** My day + Iftar to suhoor (localStorage), seed the demo circle, polish, deploy, README, demo video, submit by evening, tag the commit, stop pushing.

**Cut order if behind:** circle talk → Quran ID → journal → Progress screen. Never cut the reader and the reading track.

## Demo / judges
- "Try the demo circle" joins a seeded circle: 5 members at different verses, a few reflections, a 9-day streak.
- Submission note: "No sign-in needed. Tap Try the demo circle."
