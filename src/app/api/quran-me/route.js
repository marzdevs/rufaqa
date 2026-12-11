// Your Quran.com connection for the profile page: connected or not, your name and your current streak.
import { NextResponse } from "next/server";
import { configured, connection, userApi } from "@/lib/quranAuth";

export async function GET(request) {
  if (!configured()) return NextResponse.json({ available: false, connected: false });
  const { token, session, save } = await connection(request);
  if (!token) return save(NextResponse.json({ available: true, connected: false }));

  let streak = null;
  try {
    const data = await userApi(token, "/streaks/current-streak-days?type=QURAN", {
      timezone: request.nextUrl.searchParams.get("tz") ?? undefined,
    });
    streak = data?.data?.days ?? null;
  } catch {
    // Streak is a nice extra: the connection still works without it.
  }
  return save(NextResponse.json({ available: true, connected: true, name: session.name, streak }));
}
