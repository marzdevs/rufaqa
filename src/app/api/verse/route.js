// GET /api/verse?key=1:1
// Open http://localhost:3000/api/verse?key=1:1 to see JSON for one verse.
// Prelive only has surahs 1-2; use 67:1 after switching QF_ENV to production.

import { getVerse } from "@/lib/quran";

export async function GET(request) {
  const key = new URL(request.url).searchParams.get("key") || "1:1";

  if (!/^\d{1,3}:\d{1,3}$/.test(key)) {
    return Response.json({ error: "Use a verse key like 67:1" }, { status: 400 });
  }

  try {
    const verse = await getVerse(key);
    return Response.json({
      key,
      arabic: verse.text_uthmani,
      // Drop footnote markers and any HTML tags; keep the translation text itself.
      translation: (verse.translations?.[0]?.text ?? "").replace(/<sup[^>]*>.*?<\/sup>/g, "").replace(/<[^>]+>/g, "").trim(),
      translationName: verse.translations?.[0]?.resource_name ?? "Translation",
    });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 502 });
  }
}
