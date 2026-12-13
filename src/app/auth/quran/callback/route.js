// Step 2: Quran.com sends you back here with a one-time code. The server checks it really is the sign-in
// we started (state), swaps the code for tokens using the client secret, and saves them in encrypted cookies.
import { NextResponse } from "next/server";
import {
  ACCESS_COOKIE,
  FLAG_COOKIE,
  FLOW_COOKIE,
  POST_COOKIE,
  SESSION_COOKIE,
  cookieOptions,
  finishSignIn,
  seal,
  unseal,
} from "@/lib/quranAuth";

const MONTH = 30 * 24 * 3600; // refresh tokens last 30 days

export async function GET(request) {
  const params = request.nextUrl.searchParams;
  const back = new URL("/me", request.nextUrl.origin);
  const flow = unseal(request.cookies.get(FLOW_COOKIE)?.value ?? "");

  const fail = (reason) => {
    back.searchParams.set("quran", reason);
    const res = NextResponse.redirect(back);
    res.cookies.delete(FLOW_COOKIE);
    return res;
  };

  if (!flow || params.get("state") !== flow.state) return fail("expired"); // not the sign-in we started
  if (params.get("error")) return fail(params.get("error") === "access_denied" ? "cancelled" : "failed");
  const code = params.get("code");
  if (!code) return fail("failed");

  try {
    const { session, access, canPost } = await finishSignIn(code, flow);
    back.searchParams.set("quran", "connected");
    const res = NextResponse.redirect(back);
    res.cookies.delete(FLOW_COOKIE);
    res.cookies.set(SESSION_COOKIE, seal(session), cookieOptions(MONTH));
    res.cookies.set(ACCESS_COOKIE, seal(access), cookieOptions(3600));
    res.cookies.set(FLAG_COOKIE, "1", { ...cookieOptions(MONTH), httpOnly: false });
    if (canPost) res.cookies.set(POST_COOKIE, "1", { ...cookieOptions(MONTH), httpOnly: false });
    else res.cookies.delete(POST_COOKIE);
    return res;
  } catch (e) {
    console.error("Quran ID sign-in failed:", e.message);
    return fail("failed");
  }
}
