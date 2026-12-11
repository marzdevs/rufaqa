# Quran ID: why Rufaqa asks for these permissions

Kept for the Quran Foundation production permission request and the Connected Apps application later.
Requested Dec 10, 2026 (production). Prelive already has them granted.

## About Rufaqa
Rufaqa ("companions") helps a small, private circle of friends or family read the Quran together, one juz at
a time, each at their own pace. Members see where each friend stopped, read one ayah at a time with
translation and tafsir from the Quran Foundation API, and share short reflections with their circle.
Built for the BuildGood Ramadan Buildathon (Quran track).

## Why Quran ID
Many of our users already read on Quran.com. Without Quran ID, reading in Rufaqa stays separate, so their
Quran.com progress and streak miss those days. With Quran ID their reading continues across apps instead of
starting over in each one. Signing in is optional: Rufaqa keeps working without an account.

## Permissions and why
- **openid**: sign in with Quran ID instead of a separate Rufaqa password.
- **profile**: show who is connected ("Connected as …") so users know which account they sync to. Email
  and profile details are never shown to their circle.
- **reading_session**: when the user reads an ayah in Rufaqa, update their reading session so "Continue
  reading" on Quran.com opens where they stopped.
- **activity_day**: record the days and ayat read in Rufaqa so they count on Quran.com as if read there.
- **streak**: show the user their Quran.com streak inside Rufaqa, so reading in either app keeps it going.
  (Optional: drop it if we only send activity days.)

## How we handle user data
- Client Secret and user tokens stay on our backend; never sent to the browser.
- We access only the signed-in user's own data, and only after they connect.
- We don't sell or share it; their circle never sees their Quran ID account details.
- One tap disconnects and stops all syncing.
- We asked only for what we use (no bookmarks, notes, posts or other scopes yet).
