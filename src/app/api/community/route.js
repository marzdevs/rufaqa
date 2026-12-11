// GET /api/community?key=67:9 -> the most-liked public QuranReflect reflections on that ayah
// (loaded when you open the Community tab in the reader).

import { getCommunityReflections } from "@/lib/quran";

export async function GET(request) {
  const key = new URL(request.url).searchParams.get("key");

  if (!key || !/^\d{1,3}:\d{1,3}$/.test(key)) {
    return Response.json({ error: "Use a verse key like 67:1" }, { status: 400 });
  }

  try {
    return Response.json(await getCommunityReflections(key));
  } catch (err) {
    console.error("QuranReflect:", err.message);
    return Response.json({ error: "Couldn't load reflections from QuranReflect." }, { status: 502 });
  }
}
