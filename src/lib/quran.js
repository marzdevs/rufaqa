// Server-only helper for the Quran Foundation Content API.
// Never import this file into a client component: it uses the client secret.
// Docs: https://api-docs.quran.foundation/docs/quickstart/
//
// Note: the prelive environment only has surahs 1 (Al-Fatihah) and 2 (Al-Baqarah).
// Everything else (all 114 surahs, 30 juz) needs QF_ENV=production.

import "server-only";
import { cacheLife } from "next/cache";
import { RECITATION } from "./recitation";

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
    fields: "text_uthmani,text_uthmani_tajweed",
    translations: String(translationId),
    translation_fields: "resource_name", // so we can cite the translation by name
  });
  return data.verse;
}

// Map of the whole Quran from the API: all 114 surahs and all 30 juz.
// Each verse also has a running number (1 to 6236), so we can say how far into a juz someone is.
export async function getQuranIndex() {
  "use cache";
  cacheLife("days");

  const [{ chapters }, { juzs }, { rub_el_hizbs: rubs }] = await Promise.all([
    contentApi("/chapters"),
    contentApi("/juzs"),
    contentApi("/rub_el_hizbs"), // the 240 quarter-hizb marks (۞), 8 per juz
  ]);
  let offset = 0;
  const surahs = chapters.map((c) => {
    const s = { id: c.id, name: c.name_simple, arabic: c.name_arabic, meaning: c.translated_name?.name, count: c.verses_count, offset };
    offset += c.verses_count;
    return s;
  });
  const keyOf = (id) => {
    const s = surahs.findLast((x) => x.offset < id);
    return `${s.id}:${id - s.offset}`;
  };
  const seen = new Set();
  const juz = juzs
    .filter((j) => !seen.has(j.juz_number) && seen.add(j.juz_number))
    .sort((a, b) => a.juz_number - b.juz_number)
    .map((j) => ({
      number: j.juz_number,
      firstId: j.first_verse_id,
      lastId: j.last_verse_id,
      count: j.verses_count,
      firstKey: keyOf(j.first_verse_id),
      lastKey: keyOf(j.last_verse_id),
      surahs: Object.keys(j.verse_mapping).map(Number),
      // Where each ۞ quarter mark falls inside this juz, as ayat from its start (7 marks between the 8 quarters).
      quarters: rubs
        .filter((r) => r.first_verse_id > j.first_verse_id && r.first_verse_id <= j.last_verse_id)
        .map((r) => r.first_verse_id - j.first_verse_id),
    }));
  return { surahs, juz };
}

// Every verse of a juz or a whole surah, Arabic + translation, in one call.
export async function getJuzVerses(juz, translationId = 20) {
  "use cache";
  cacheLife("days");
  return fetchVerses(`/verses/by_juz/${juz}`, translationId);
}

export async function getSurahVerses(chapter, translationId = 20) {
  "use cache";
  cacheLife("days");
  return fetchVerses(`/verses/by_chapter/${chapter}`, translationId);
}

// The API gives an audio path like "Alafasy/mp3/067001.mp3"; the files are served from verses.quran.com.
function audioUrl(path) {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  if (path.startsWith("//")) return `https:${path}`;
  return `https://verses.quran.com/${path}`;
}

async function fetchVerses(path, translationId) {
  const data = await contentApi(path, {
    fields: "text_uthmani,text_uthmani_tajweed",
    translations: String(translationId),
    translation_fields: "resource_name",
    audio: String(RECITATION.id), // a recorded recitation of each ayah
    per_page: "1000", // the longest juz has 564 ayat, the longest surah 286
  });
  return data.verses.map((v) => ({
    id: v.id, // absolute ayah number, 1 to 6236
    key: v.verse_key,
    number: v.verse_number,
    arabic: v.text_uthmani,
    tajweed: parseTajweed(v.text_uthmani_tajweed ?? ""),
    audio: audioUrl(v.audio?.url),
    translation: cleanText(v.translations?.[0]?.text ?? ""),
    translationName: v.translations?.[0]?.resource_name ?? "Translation",
  }));
}

// The API marks tajweed like: تَبَ<tajweed class=madda_normal>ـٰ</tajweed>رَكَ ... <span class=end>١</span>
// We turn it into plain pieces, [text, rule] (rule is "" for unmarked text), so the page never inserts API HTML.
function parseTajweed(html) {
  const pieces = [];
  const re = /<tajweed class=["']?([a-z_]+)["']?>(.*?)<\/tajweed>|<span class=["']?end["']?>.*?<\/span>|<[^>]+>/g;
  let last = 0;
  for (const m of html.matchAll(re)) {
    if (m.index > last) pieces.push([html.slice(last, m.index), ""]);
    if (m[1]) pieces.push([m[2].replace(/<[^>]+>/g, ""), m[1]]);
    last = m.index + m[0].length;
  }
  if (last < html.length) pieces.push([html.slice(last), ""]);
  if (pieces.length) pieces[pieces.length - 1][0] = pieces[pieces.length - 1][0].trimEnd();
  return pieces.filter(([text]) => text);
}

// Tafsir for one ayah. 169 = Ibn Kathir (Abridged), English; 16 = Tafsir Muyassar and 14 = Ibn Kathir, Arabic.
// Ibn Kathir often explains several ayat together, so we also return which ones this passage covers.
export async function getTafsir(verseKey, tafsirId = 169) {
  "use cache";
  cacheLife("days");

  const { tafsir } = await contentApi(`/tafsirs/${tafsirId}/by_ayah/${verseKey}`);
  const keys = Object.keys(tafsir.verses ?? {});
  return {
    id: tafsirId,
    name: tafsir.resource_name,
    covers: keys.length > 1 ? `${keys[0]}–${keys[keys.length - 1].split(":")[1]}` : verseKey,
    paragraphs: htmlToParagraphs(tafsir.text ?? ""),
  };
}

// The API returns small bits of HTML (footnote <sup> tags, <p>, <h2>). We show plain text only.
function cleanText(html) {
  return decode(html.replace(/<sup[^>]*>.*?<\/sup>/g, "").replace(/<[^>]+>/g, "")).trim();
}

// Split the tafsir HTML into blocks, keeping headings (<h1>-<h6>) and noting which blocks are Arabic,
// so the reader can show headings as headings and Arabic right-to-left.
function htmlToParagraphs(html) {
  const blocks = [];
  const re = /<(h\d|p|div|li)[^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = re.exec(html))) {
    const text = cleanText(m[2]);
    if (text) blocks.push({ text, heading: /^h\d$/i.test(m[1]), arabic: isMostlyArabic(text) });
  }
  // Fallback if the HTML had no block tags at all.
  if (blocks.length === 0 && cleanText(html)) blocks.push({ text: cleanText(html), heading: false, arabic: false });
  return blocks;
}

function isMostlyArabic(text) {
  const letters = text.replace(/[^\p{L}]/gu, "");
  const arabic = letters.replace(/[^\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g, "");
  return letters.length > 0 && arabic.length / letters.length > 0.6;
}

function decode(s) {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

// ---------- QuranReflect: public reflections from Quran.com readers ----------
// These are personal reflections written by people on QuranReflect (Quran Foundation), not tafsir.
// They use their own scope, so they get their own app token.
let reflectToken = { token: null, expiresAt: 0 };

async function getReflectToken() {
  if (reflectToken.token && Date.now() < reflectToken.expiresAt - 60_000) return reflectToken.token;
  const res = await requestToken("content.reflections.read");
  if (!res.ok) throw new Error(`QuranReflect token request failed (${ENV}): ${res.status}`);
  const data = await res.json();
  reflectToken = { token: data.access_token, expiresAt: Date.now() + data.expires_in * 1000 };
  return reflectToken.token;
}

// The most-liked English reflections on one ayah (e.g. "67:9").
// "use cache" with "days": kept for a day and never past a week (Quran Foundation's caching limit).
export async function getCommunityReflections(verseKey, limit = 3) {
  "use cache";
  cacheLife("days");

  const [chapter, verse] = verseKey.split(":");
  const url = new URL(`${URLS[ENV].api}/quran-reflect/v1/posts/feed`);
  Object.entries({
    tab: "popular",
    languages: "2", // English
    "filter[postTypeIds]": "1", // reflections (2 = lessons)
    "filter[references][0][chapterId]": chapter,
    "filter[references][0][from]": verse,
    "filter[references][0][to]": verse,
    limit: String(limit),
    page: "1",
  }).forEach(([k, v]) => url.searchParams.set(k, v));

  const headers = { "x-auth-token": await getReflectToken(), "x-client-id": process.env.QF_CLIENT_ID };
  let res = await fetch(url, { headers });
  // The feed often answers 503 ("busy") for a moment, and quickly. Try up to twice more,
  // waiting a little longer each time.
  for (const wait of [500, 1500]) {
    if (res.status < 500) break;
    await new Promise((r) => setTimeout(r, wait));
    res = await fetch(url, { headers });
  }
  if (!res.ok) throw new Error(`QuranReflect feed failed (${ENV}): ${res.status}`);
  const data = await res.json();

  return {
    total: data.total ?? 0,
    posts: (data.data ?? []).map((p) => ({
      id: p.id,
      author: p.author?.fullName?.trim() || p.author?.username || "A QuranReflect reader",
      body: decode(String(p.body ?? "").replace(/<[^>]+>/g, "")).replace(/\r\n/g, "\n").trim(),
      likes: p.likesCount ?? 0,
      date: p.publishedAt ?? p.createdAt,
      // Other ayat the same reflection is about, besides this one.
      alsoAbout: (p.references ?? [])
        .map((r) => `${r.chapterId}:${r.from}${r.to && r.to !== r.from ? `-${r.to}` : ""}`)
        .filter((k) => k !== verseKey),
      url: `https://quranreflect.com/posts/${p.id}`,
    })),
  };
}
