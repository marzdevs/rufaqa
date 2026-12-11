# Companion features: plan for Dec 11–13

Short design and to-do list for the last days before the BuildGood deadline (Sun Dec 13, 10:59 PM Central).
Tick the boxes as we go.

## Why

Rufaqa should feel like friends pulling each other along: fun, warm, encouraging. People must never lose
their progress. Judges still get in with one tap.

## Goals

- People can save their account with Google and keep everything (circle, progress, reflections, points).
- The circle feels like a team: a shared khatm count, a celebration when you finish a juz, kind one-tap cheers.
- A circle-only leaderboard with points, so reading feels a little like a game.
- A shareable "I finished juz 5 with my circle" card that brings new people in.

## Non-goals (this week)

- A global leaderboard (circle only for now).
- Stamps and stickers on profiles (later; they will come from the same data as points).
- Family circle (later).
- Moving My day, Iftar to suhoor and private journal entries to Supabase (later; they stay in localStorage).
- Quran ID login.
- Morning/evening hadith adhkar (needs a reliable hadith source with references; after the deadline).

## Anti-goals (a failure even if it works)

- Judges hit a login wall. "Try the demo circle" must stay one tap, no login.
- Points that reward rushing through ayat.
- Anyone's email shown to the circle, or private data (prayers, du'a, meals) shown anywhere.
- Fake or padded numbers.
- AI text about verses. The finish card and celebration show only Quran Foundation API text with citation.

## Approaches considered

**Login**
- **Supabase Google sign-in, linked to the existing anonymous account (picked).** Keeps the same user id,
  so nothing is lost. Built into Supabase, no passwords stored by us.
- Email magic link: free Supabase email is limited to a few emails an hour.
- Quran ID as login: scores points but needs extra server work; too risky this close to the deadline.

**Points**
- **A. Count points from data we already save (picked).** No points table; past reading counts too,
  so the demo circle has real scores right away. Stamps later use the same data.
- B. A points log table: flexible, but more work, and earlier reading wouldn't count.
- C. Stamps only: calm, but not the game feel Marwa wants.

## Design

### 1. Google sign-in
- Me page: "Save with Google" for anonymous users (`supabase.auth.linkIdentity({ provider: "google" })`),
  "Signed in as <name> · Sign out" for Google users.
- Welcome screen: "Already have an account? Sign in with Google" (`signInWithOAuth`) for new phones.
- An `/auth/callback` route that finishes the sign-in and returns to the app.
- Demo circle and anonymous use keep working exactly as now.
- If Google is already used by another account, show a kind message and offer "Sign in instead".
- Marwa's setup (step-by-step guide to follow): Google Cloud OAuth client, Supabase Google provider +
  manual linking on, allowed redirect URLs (Vercel site + localhost only), consent screen "In production".
- The Google client secret lives only in the Supabase dashboard, never in code or GitHub.

### 2. Khatm counter (Circle home)
- "Together you've read 47 juz: 1 khatm and 17 juz toward the next."
- Total = number of rows in `juz_finishes` for the circle. No schema change.

### 3. "Masha'Allah" moment
- When you finish a juz in the reader: a calm full-screen card, the last ayah of that juz (Arabic +
  translation + citation from the Content API), "You finished juz 4", buttons: Continue to juz 5, Share.
- Circle home shows "Sara finished juz 4" for recent finishes (last 24 hours).

### 4. Circle leaderboard
- A "This week" board (resets every Saturday) and an "All time" tab, on a new screen linked from Circle home.
- Everyone in the circle appears, with their color and initial. Tap a row to see how they earned it.
- Points:

| Action | Points |
|---|---|
| A day you read (`reading_days` row) | 10 |
| Each ayah read (`reading_days.ayat`) | 1 |
| Finishing a juz (`juz_finishes`) | 50 |
| Writing a reflection | 5 |
| A friend taps "Benefited" on your reflection | 2 |
| Sending a cheer | 2 |

- Computed by one `security definer` SQL function `circle_points(circle, since)` that only returns rows
  for members of that circle.

### 5. One-tap cheers
- New table `cheers` (circle_id, from_user, to_user, kind, verse_key/juz, created_at). RLS: members of
  the circle only; insert only as yourself; one cheer per kind per friend per day.
- Preset kinds only, no free text: "Saving your spot at 67:9", "Masha'Allah on finishing juz 3",
  "Reading now, join me?"
- Send from a friend's row in "Where everyone is". The friend sees new cheers on Circle home.

### 6. Shareable finish card (if time allows)
- An image route using Next's `ImageResponse`: "I finished juz 5 with my circle", Rufaqa name,
  link to the site. No private data, no member names except your own display name.

### 7. Du'as from the Quran (My day)
- A "Du'as from the Quran" list: a fixed set of verse keys (2:201, 2:250, 2:286, 3:8, 3:16, 3:147, 3:193,
  7:23, 14:40, 14:41, 17:24, 18:10, 20:114, 23:118, 25:74, 59:10, 66:8). We pick which ayat; the Arabic,
  translation and citation come only from the Content API. Tap to open, "Made today" check, Listen.
- Marwa checks each one shows the expected du'a before we ship.
- Private, localStorage, like the rest of My day. The existing personal du'a list stays.

### 8. Dhikr counter (My day)
- Three tap counters: SubhanAllah, Alhamdulillah, Allahu akbar, 33 each, with a gentle "Done" at 33.
- Only these short phrases are typed in the app (not Quran text, no explanations). Saved per day in localStorage.

### 9. Days fasted (My day)
- One toggle per day: "Fasting today". Private, localStorage.

### 10. Stats page (private)
- A new `/stats` screen, opened from My day and the Me page. Week by week (Saturday to Friday), with
  previous/next week arrows.
- Quran: pages read, ayat read, days read (from your own `reading_days` rows in Supabase).
- Pages: the Content API gives each ayah's mushaf page; a server route builds and caches the first ayah
  of each of the 604 pages, and a day's pages are the pages its ayah range spans ("about 6 pages").
- Health (habits only, no calories or weight): water glasses per day, meals checked, morning check-in mix.
- Worship: prayers prayed, tahajjud nights, days fasted, dhikr totals, Quran du'as made.
- Everything except Quran reading stays in localStorage and is never sent to the circle.

### Docs
- Update CLAUDE.md: "No global leaderboards" becomes "Circle-only leaderboard with points; no global
  rankings". Add Google sign-in to the stack.
- README "Built with": Supabase Google auth.

## Left to the builder
- Exact layout of the leaderboard and celebration card (follow the design tokens: no emoji, flat, calm).
- Week start computed from the reader's local date, like `reading_days`.
- Known limit: `juz_finishes` stores one finish per person per juz per circle, so a second khatm by the
  same person won't add new rows. Fine for the hackathon; fix later if needed.

## To-do

- [ ] Marwa: Google Cloud + Supabase setup (guide coming)
- [ ] Google sign-in (Me page, Welcome screen, callback route)
- [ ] Khatm counter on Circle home
- [ ] "Masha'Allah" moment + "Sara finished juz 4" on Circle home
- [ ] SQL: `circle_points` function → Marwa runs it in Supabase
- [ ] Leaderboard screen (This week / All time)
- [ ] SQL: `cheers` table → Marwa runs it in Supabase
- [ ] One-tap cheers
- [ ] Days fasted toggle + dhikr counter in My day
- [ ] Du'as from the Quran in My day (Marwa checks each du'a)
- [ ] Stats page (week by week, pages read)
- [ ] Shareable finish card (if time)
- [ ] Update CLAUDE.md and README
- [ ] Sunday: demo video, submit, tag the commit, stop pushing
