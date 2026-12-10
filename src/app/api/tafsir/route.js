// GET /api/tafsir?key=67:3 -> tafsir passage for that ayah (loaded when you open the Tafsir tab).

import { getTafsir } from "@/lib/quran";

export async function GET(request) {
  const key = new URL(request.url).searchParams.get("key");

  if (!key || !/^\d{1,3}:\d{1,3}$/.test(key)) {
    return Response.json({ error: "Use a verse key like 67:1" }, { status: 400 });
  }

  try {
    return Response.json(await getTafsir(key));
  } catch (err) {
    return Response.json({ error: err.message }, { status: 502 });
  }
}
