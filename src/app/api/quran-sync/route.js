// After you read an ayah in Rufaqa (only if you connected Quran.com):
// 1. your Quran.com reading session moves to that ayah, so "Continue reading" on Quran.com picks up there;
// 2. the ayah is added to today's activity on Quran.com, which counts toward your streak there.
import { NextResponse } from "next/server";
import { connection, userApi } from "@/lib/quranAuth";

const KEY = /^(\d{1,3}):(\d{1,3})$/;

export async function POST(request) {
  const { token, save } = await connection(request);
  if (!token) return save(new NextResponse(null, { status: 204 })); // not connected: nothing to do

  const { verseKey, seconds, timezone } = await request.json().catch(() => ({}));
  const m = KEY.exec(verseKey ?? "");
  if (!m) return save(NextResponse.json({ error: "Not an ayah" }, { status: 400 }));
  const chapterNumber = Number(m[1]);
  const verseNumber = Number(m[2]);
  if (chapterNumber < 1 || chapterNumber > 114 || verseNumber < 1) {
    return save(NextResponse.json({ error: "Not an ayah" }, { status: 400 }));
  }

  const results = await Promise.allSettled([
    userApi(token, "/reading-sessions", { method: "POST", body: { chapterNumber, verseNumber } }),
    userApi(token, "/activity-days", {
      method: "POST",
      timezone,
      body: {
        type: "QURAN",
        seconds: Math.max(1, Math.min(Math.round(Number(seconds) || 1), 600)), // time on this ayah, capped
        ranges: [`${verseKey}-${verseKey}`],
        mushafId: 1,
        // No date: Quran.com counts it for "today" in your time zone (x-timezone), as live reading time.
      },
    }),
  ]);
  const failed = results.filter((r) => r.status === "rejected").map((r) => r.reason.message);
  if (failed.length) console.error("Quran.com sync:", failed.join(" | "));
  return save(NextResponse.json({ ok: failed.length === 0, failed }));
}
