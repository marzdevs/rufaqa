// Quran ID (Quran.com sign-in) and the Quran Foundation User APIs. SERVER ONLY: never import this from a
// "use client" file. It uses the client secret and the user's tokens, which must never reach the browser.
//
// How it works:
// 1. /auth/quran/login sends you to Quran.com to sign in (OAuth 2.0 authorization code flow with PKCE).
// 2. Quran.com sends you back to /auth/quran/callback with a one-time code; the server swaps it for tokens.
// 3. The tokens are kept in an encrypted, httpOnly cookie (the browser stores it but can't read it).
// 4. When you read in Rufaqa, /api/quran-sync uses the token to update your Quran.com reading session
//    and activity day.
//
// QF_AUTH_ENV picks prelive (testing) or production. Quran text still comes from QF_ENV (src/lib/quran.js).

import crypto from "crypto";

const ENV = process.env.QF_AUTH_ENV === "production" ? "production" : "prelive";
const ISSUER = ENV === "production" ? "https://oauth2.quran.foundation" : "https://prelive-oauth2.quran.foundation";
export const API_BASE = ENV === "production" ? "https://apis.quran.foundation" : "https://apis-prelive.quran.foundation";
const CLIENT_ID = process.env.QF_AUTH_CLIENT_ID;
const CLIENT_SECRET = process.env.QF_AUTH_CLIENT_SECRET;

// Only what Rufaqa uses (see docs/quran-id-permissions.md). "post": share a reflection to QuranReflect,
// only when you tick "Also post to QuranReflect". Prelive allows it already; production asks for it only once
// QF_AUTH_POST=on, i.e. after Quran Foundation approved the scope (asking for an unapproved scope breaks sign-in).
const POST_ON = ENV === "prelive" || process.env.QF_AUTH_POST === "on";
export const SCOPES = "openid offline_access profile reading_session activity_day streak" + (POST_ON ? " post" : "");

export const SESSION_COOKIE = "qf_session"; // encrypted: who you are + refresh token
export const ACCESS_COOKIE = "qf_access"; // encrypted: short-lived access token
export const FLAG_COOKIE = "qf_connected"; // readable by the page: "1" when connected (no secrets in it)
export const POST_COOKIE = "qf_post"; // readable by the page: "1" when this sign-in allows posting to QuranReflect
export const FLOW_COOKIE = "qf_flow"; // encrypted, 10 minutes: state, nonce and PKCE verifier during sign-in

export const configured = () => Boolean(CLIENT_ID && CLIENT_SECRET && process.env.QF_SESSION_SECRET);

// The sign-in addresses, read from Quran Foundation's discovery file (cached for a day).
let discovery = null;
export async function endpoints() {
  if (discovery && discovery.at > Date.now() - 24 * 3600 * 1000) return discovery.data;
  const res = await fetch(`${ISSUER}/.well-known/openid-configuration`, { cache: "no-store" });
  if (!res.ok) throw new Error("Quran.com sign-in is unavailable right now");
  discovery = { at: Date.now(), data: await res.json() };
  return discovery.data;
}

// ---------- Encrypted cookies (AES-256-GCM, key from QF_SESSION_SECRET) ----------

const key = () => crypto.createHash("sha256").update(process.env.QF_SESSION_SECRET ?? "").digest();

export function seal(value) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64url");
}

export function unseal(text) {
  try {
    const raw = Buffer.from(text, "base64url");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    return JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8"));
  } catch {
    return null; // tampered with, or made with another secret
  }
}

export const cookieOptions = (maxAge) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge,
});

// ---------- Sign-in flow ----------

const random = (bytes = 32) => crypto.randomBytes(bytes).toString("base64url");

// Everything needed to send you to Quran.com, plus what to remember until you come back.
export async function startSignIn(redirectUri) {
  const { authorization_endpoint } = await endpoints();
  const flow = { state: random(16), nonce: random(16), verifier: random(32), redirectUri };
  const challenge = crypto.createHash("sha256").update(flow.verifier).digest("base64url");
  const url = new URL(authorization_endpoint);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: CLIENT_ID,
    redirect_uri: redirectUri,
    scope: SCOPES,
    state: flow.state,
    nonce: flow.nonce,
    code_challenge: challenge,
    code_challenge_method: "S256",
  }).toString();
  return { url: url.toString(), flow };
}

async function tokenRequest(params) {
  const { token_endpoint } = await endpoints();
  const res = await fetch(token_endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64"),
    },
    body: new URLSearchParams(params),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error_description || data.error || `Token request failed (${res.status})`);
  return data;
}

// The id_token's claims. It comes straight from the token endpoint over HTTPS with our client secret, so
// (as OpenID Connect allows) we check its issuer, audience, expiry and nonce rather than its signature.
function idClaims(idToken, nonce) {
  const claims = JSON.parse(Buffer.from(idToken.split(".")[1], "base64url").toString("utf8"));
  const issuerOk = claims.iss?.replace(/\/$/, "") === ISSUER;
  const audOk = Array.isArray(claims.aud) ? claims.aud.includes(CLIENT_ID) : claims.aud === CLIENT_ID;
  if (!issuerOk || !audOk || claims.exp * 1000 < Date.now() || claims.nonce !== nonce) {
    throw new Error("The sign-in reply didn't check out. Please try again.");
  }
  return claims;
}

// Back from Quran.com: swap the code for tokens. Returns the cookies to save.
export async function finishSignIn(code, flow) {
  const tokens = await tokenRequest({
    grant_type: "authorization_code",
    code,
    redirect_uri: flow.redirectUri,
    code_verifier: flow.verifier,
  });
  const claims = idClaims(tokens.id_token, flow.nonce);
  const name = [claims.first_name, claims.last_name].filter(Boolean).join(" ") || null;
  return {
    canPost: (tokens.scope ?? SCOPES).split(" ").includes("post"), // what Quran.com actually granted
    session: { sub: claims.sub, name, refresh: tokens.refresh_token },
    access: { token: tokens.access_token, exp: Date.now() + (tokens.expires_in ?? 3600) * 1000 },
  };
}

// A working access token: the saved one, or a fresh one from the refresh token (which then changes too).
// Returns { token, session?, access? }: session/access are set when the cookies need saving again.
export async function accessToken(session, access) {
  if (access?.token && access.exp > Date.now() + 60_000) return { token: access.token };
  if (!session?.refresh) return { token: null };
  const tokens = await tokenRequest({ grant_type: "refresh_token", refresh_token: session.refresh });
  const nextAccess = { token: tokens.access_token, exp: Date.now() + (tokens.expires_in ?? 3600) * 1000 };
  return { token: nextAccess.token, access: nextAccess, session: { ...session, refresh: tokens.refresh_token ?? session.refresh } };
}

// Disconnect: tell Quran.com to cancel the refresh token (best effort).
export async function revoke(refreshToken) {
  if (!refreshToken) return;
  const { revocation_endpoint } = await endpoints();
  await fetch(revocation_endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString("base64"),
    },
    body: new URLSearchParams({ token: refreshToken, token_type_hint: "refresh_token" }),
    cache: "no-store",
  }).catch(() => {});
}

// ---------- User APIs ----------

// service: "auth" for reading sessions, activity and the like; "quran-reflect" for QuranReflect posts
// (QuranReflect lives under its own path on the same host).
export async function userApi(token, path, { method = "GET", body, timezone, service = "auth" } = {}) {
  const res = await fetch(`${API_BASE}/${service}/v1${path}`, {
    method,
    headers: {
      "x-auth-token": token,
      "x-client-id": CLIENT_ID,
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(timezone ? { "x-timezone": timezone } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Quran.com request failed (${res.status})`);
    err.status = res.status;
    err.type = data.type; // e.g. "insufficient_scope" when you signed in before a permission was added
    throw err;
  }
  return data;
}

// ---------- For API routes: your Quran.com connection from the request's cookies ----------

// Returns { token, save(res) } (token null if not connected). Call save(res) on the response you send,
// so a refreshed token is kept. Clears the cookies if Quran.com no longer accepts the refresh token.
export async function connection(request) {
  const session = unseal(request.cookies.get(SESSION_COOKIE)?.value ?? "");
  const access = unseal(request.cookies.get(ACCESS_COOKIE)?.value ?? "");
  if (!session) return { token: null, session: null, save: (res) => res };
  try {
    const result = await accessToken(session, access);
    return {
      token: result.token,
      session: result.session ?? session,
      save: (res) => {
        if (result.session) res.cookies.set(SESSION_COOKIE, seal(result.session), cookieOptions(30 * 24 * 3600));
        if (result.access) res.cookies.set(ACCESS_COOKIE, seal(result.access), cookieOptions(3600));
        return res;
      },
    };
  } catch {
    // The refresh token expired or was cancelled: you're disconnected.
    return {
      token: null,
      session: null,
      save: (res) => {
        for (const name of [SESSION_COOKIE, ACCESS_COOKIE, FLAG_COOKIE, POST_COOKIE]) res.cookies.delete(name);
        return res;
      },
    };
  }
}
