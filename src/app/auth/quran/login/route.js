// Step 1 of "Sign in with Quran.com": remember a few random values, then send you to Quran.com.
import { NextResponse } from "next/server";
import { FLOW_COOKIE, configured, cookieOptions, seal, startSignIn } from "@/lib/quranAuth";

export async function GET(request) {
  const back = new URL("/me", request.nextUrl.origin);
  if (!configured()) {
    back.searchParams.set("quran", "unavailable");
    return NextResponse.redirect(back);
  }
  try {
    const { url, flow } = await startSignIn(new URL("/auth/quran/callback", request.nextUrl.origin).toString());
    const res = NextResponse.redirect(url);
    res.cookies.set(FLOW_COOKIE, seal(flow), cookieOptions(10 * 60)); // 10 minutes to finish signing in
    return res;
  } catch {
    back.searchParams.set("quran", "unavailable");
    return NextResponse.redirect(back);
  }
}
