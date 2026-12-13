// Disconnect Quran.com: cancel the refresh token at Quran.com and delete the cookies.
// Rufaqa itself (your circle, progress, reflections) is untouched.
import { NextResponse } from "next/server";
import { ACCESS_COOKIE, FLAG_COOKIE, POST_COOKIE, SESSION_COOKIE, revoke, unseal } from "@/lib/quranAuth";

export async function POST(request) {
  const session = unseal(request.cookies.get(SESSION_COOKIE)?.value ?? "");
  await revoke(session?.refresh);
  const res = NextResponse.json({ ok: true });
  for (const name of [SESSION_COOKIE, ACCESS_COOKIE, FLAG_COOKIE, POST_COOKIE]) res.cookies.delete(name);
  return res;
}
