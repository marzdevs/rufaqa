// Server-only helper for the Quran Foundation Content API.
// Never import this file into a client component: it uses the client secret.
// Docs: https://api-docs.quran.foundation/docs/quickstart/
//
// Note: the prelive environment only has surahs 1 (Al-Fatihah) and 2 (Al-Baqarah).
// Al-Mulk (67) only works once QF_ENV=production.

import "server-only";
import { cacheLife } from "next/cache";

const ENV = process.env.QF_ENV === "production" ? "production" : "prelive";

const URLS = {
  prelive: {
    auth: "https://prelive-oauth2.quran.foundation",
    api: "https://apis-prelive.quran.foundation",
  },
  production: {
    auth: "https://oauth2.quran.foundation",
    api: "https://apis.quran.foundation",
  },
};

// Older apps use the broad "content" scope; newer apps get granular scopes.
// We try QF_SCOPE (if set), then "content", then the granular pair.
const SCOPES = [
  process.env.QF_SCOPE,
  "content",
  "content.quran.read content.translations.read content.tafsirs.read",
  "content.quran.read content.translations.read",
].filter(Boolean);

let cached = { token: null, expiresAt: 0, scope: null };

async function requestToken(scope) {
  const basic = Buffer.from(`${process.env.QF_CLIENT_ID}:${process.env.QF_CLIENT_SECRET}`).toString("base64");
  return fetch(`${URLS[ENV].auth}/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials", scope }),
    cache: "no-store",
  });
}

// Get an app access token (client credentials) and reuse it until it is about to expire (tokens last 1 hour).
async function getToken() {
  if (cached.token && Date.now() < cached.expiresAt - 60_000) return cached.token;
  if (!process.env.QF_CLIENT_ID || !process.env.QF_CLIENT_SECRET) {
    throw new Error("QF_CLIENT_ID / QF_CLIENT_SECRET are missing. Add them to .env.local (or Vercel env vars).");
  }

  const scopes = cached.scope ? [cached.scope] : SCOPES;
  let lastError = "";
  for (const scope of scopes) {
    const res = await requestToken(scope);
    if (res.ok) {
      const data = await res.json();
      cached = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000, scope };
      return cached.token;
    }
    const body = await res.text();
    lastError = `${res.status} ${body.slice(0, 200)}`;
    // Only move on to the next scope if this one was rejected; other errors (bad keys) stop here.
    if (!body.includes("invalid_scope")) break;
  }
  throw new Error(`Quran Foundation token request failed (${ENV}): ${lastError}`);
}

// Call any Content API path, e.g. "/verses/by_key/1:1".
export async function contentApi(path, params = {}) {
  const token = await getToken();
  const url = new URL(`${URLS[ENV].api}/content/api/v4${path}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url, {
    headers: { "x-auth-token": token, "x-client-id": process.env.QF_CLIENT_ID },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Content API ${path} failed (${ENV}): ${res.status} ${body.slice(0, 200)}`);
  }
  return res.json();
}

// One verse with Uthmani Arabic and one translation.
// 20 = Saheeh International (checked available with our keys; 131 Khattab returned nothing).
// List others with GET /resources/translations.
// "use cache": Quran text doesn't change, so Next.js keeps the result for days (Cache Components).
export async function getVerse(verseKey, translationId = 20) {
  "use cache";
  cacheLife("days");

  const data = await contentApi(`/verses/by_key/${verseKey}`, {
    fields: "text_uthmani",
    translations: String(translationId),
    translation_fields: "resource_name", // so we can cite the translation by name
  });
  return data.verse;
}
