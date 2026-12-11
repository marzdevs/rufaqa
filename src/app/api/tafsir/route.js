// GET /api/tafsir?key=67:3 -> tafsir passage for that ayah (loaded when you open the Tafsir tab).
// Optional &id=: 169 Ibn Kathir (Abridged, English, the default), 16 Tafsir Muyassar (Arabic, the Meaning tab
// in Arabic), 14 Ibn Kathir (Arabic). Only these three, all from the Quran Foundation Content API.

import { getTafsir } from "@/lib/quran";

const TAFSIRS = [169, 16, 14];

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const key = params.get("key");
  const id = Number(params.get("id") ?? 169);
  if (!TAFSIRS.includes(id)) return Response.json({ error: "Unknown tafsir" }, { status: 400 });

  if (!key || !/^\d{1,3}:\d{1,3}$/.test(key)) {
    return Response.json({ error: "Use a verse key like 67:1" }, { status: 400 });
  }

  try {
    return Response.json(await getTafsir(key, id));
  } catch (err) {
    return Response.json({ error: err.message }, { status: 502 });
  }
}
