# Companion features: plan for Dec 11–13

Short design and to-do list for the last days before the BuildGood deadline (Sun Dec 13, 11:59 PM EST).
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
- C. Stamps only: calm, but not the game feel the owner wants.

## Design

### 1. Google sign-in
- Me page: "Save with Google" for anonymous users (`supabase.auth.linkIdentity({ provider: "google" })`),
  "Signed in as <name> · Sign out" for Google users.
- Welcome screen: "Already have an account? Sign in with Google" (`signInWithOAuth`) for new phones.
- An `/auth/callback` route that finishes the sign-in and returns to the app.
- Demo circle and anonymous use keep working exactly as now.
- If Google is already used by another account, show a kind message and offer "Sign in instead".
- Owner's setup (step-by-step guide to follow): Google Cloud OAuth client, Supabase Google provider +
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

### Docs
- Update CLAUDE.md: "No global leaderboards" becomes "Circle-only leaderboard with points; no global
  rankings". Add Google sign-in to the stack.
- README "Built with": Supabase Google auth.

## Left to the builder
- Exact layout of the leaderboard and celebration card (follow the design tokens: no emoji, flat, calm).
- Week start computed from the reader's local date, like `reading_days`.
- Known limit: `juz_finishes` stores one finish per person per juz per circle, so a second khatm by the
  same person won't add new rows. Fine for the hackathon; fix later if needed.

## Decided (Dec 10): no ayah points, reflections capped at 3 a day, seeded members + you in the demo, week starts Sunday, own page linked from Circle home

## Open questions (decide before the leaderboard)
- Per-ayah points reward rushing (an anti-goal). Drop them, or cap at ~20 a day?
- Points for *sending* cheers invite farming. Give points for receiving instead, or none?
- Demo circle: show only the seeded members on the board, or visitors too?
- Week start: Saturday (plan) or Sunday (like the calendar)? Pick one for both.

## Change on Dec 10: Quran ID instead of Google
Prelive already had the user permissions granted, so Quran ID sign-in was built instead of Google sign-in
(it scores with Quran Foundation judges and syncs reading to Quran.com). Production permissions are requested.
Google sign-in moves to "later".

## Build order and cut order
Build top to bottom; if time runs out, cut from the bottom.
1. Khatm counter + "Masha'Allah" moment (no setup)
2. Google sign-in
3. Points + leaderboard
4. Cheers
5. Shareable finish card

## To-do

- [x] Quran ID sign-in + reading sync (replaces Google sign-in, see above)
- [ ] Google sign-in (later)
- [x] Khatm counter on Circle home
- [x] "Masha'Allah" moment + "Sara finished juz 4" on Circle home
- [x] SQL: `circle_points` function → the owner runs it in Supabase
- [x] Leaderboard screen (This week / All time)
- [x] SQL: `cheers` table → the owner runs it in Supabase
- [x] One-tap cheers
- [ ] Shareable finish card (if time)
- [ ] Update CLAUDE.md and README
- [ ] Sunday: demo video, submit, tag the commit, stop pushing
